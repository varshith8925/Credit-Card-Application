package com.creditcard.service;

import com.creditcard.dto.request.ApplicationRequest;
import com.creditcard.dto.response.ApplicationResponse;
import com.creditcard.dto.response.ApplicationStatusResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.entity.CreditCard;
import com.creditcard.entity.CreditCardApplication;
import com.creditcard.entity.CreditScore;
import com.creditcard.entity.Customer;
import com.creditcard.enums.ApplicationStatus;
import com.creditcard.enums.AuditAction;
import com.creditcard.enums.CardType;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.ApplicationRepository;
import com.creditcard.repository.CreditCardRepository;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.util.CardNumberGenerator;
import com.creditcard.util.CardNumberMasker;
import com.creditcard.util.CardNumberValidator;
import com.creditcard.util.PinGenerator;
import com.creditcard.util.SensitiveDataHasher;
import java.math.BigDecimal;
import java.util.concurrent.atomic.AtomicReference;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class ApplicationService {
    private static final int MAX_CARD_NUMBER_ATTEMPTS = 5;

    private final CustomerRepository customerRepository;
    private final ApplicationRepository applicationRepository;
    private final CreditCardRepository creditCardRepository;
    private final DocumentVerificationClient documentVerificationClient;
    private final CreditRatingService creditRatingService;
    private final CardNumberGenerator cardNumberGenerator;
    private final CardNumberValidator cardNumberValidator;
    private final PinGenerator pinGenerator;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;
    private final SensitiveDataHasher sensitiveDataHasher;
    private final TransactionTemplate transactionTemplate;

    public ApplicationService(
            CustomerRepository customerRepository,
            ApplicationRepository applicationRepository,
            CreditCardRepository creditCardRepository,
            DocumentVerificationClient documentVerificationClient,
            CreditRatingService creditRatingService,
            CardNumberGenerator cardNumberGenerator,
            CardNumberValidator cardNumberValidator,
            PinGenerator pinGenerator,
            PasswordEncoder passwordEncoder,
            AuditLogService auditLogService,
            SensitiveDataHasher sensitiveDataHasher,
            PlatformTransactionManager transactionManager) {
        this.customerRepository = customerRepository;
        this.applicationRepository = applicationRepository;
        this.creditCardRepository = creditCardRepository;
        this.documentVerificationClient = documentVerificationClient;
        this.creditRatingService = creditRatingService;
        this.cardNumberGenerator = cardNumberGenerator;
        this.cardNumberValidator = cardNumberValidator;
        this.pinGenerator = pinGenerator;
        this.passwordEncoder = passwordEncoder;
        this.auditLogService = auditLogService;
        this.sensitiveDataHasher = sensitiveDataHasher;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.transactionTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    public ApplicationResponse submit(Long userId, ApplicationRequest request) {
        for (int attempt = 0; attempt < MAX_CARD_NUMBER_ATTEMPTS; attempt++) {
            AtomicReference<String> attemptedCardNumber = new AtomicReference<>();
            try {
                return transactionTemplate.execute(status ->
                        submitInTransaction(userId, request, attemptedCardNumber));
            } catch (CardNumberCollisionException exception) {
                // A pre-existing number was found; retry the complete transaction with a fresh number.
            } catch (DataIntegrityViolationException exception) {
                String candidate = attemptedCardNumber.get();
                if (candidate == null || !creditCardRepository.existsByCardNumber(candidate)) {
                    throw exception;
                }
            }
        }
        throw new ApiException(HttpStatus.CONFLICT, "CARD_NUMBER_GENERATION_FAILED",
                "A unique simulated card number could not be generated. Please try again.");
    }

    private ApplicationResponse submitInTransaction(
            Long userId, ApplicationRequest request, AtomicReference<String> attemptedCardNumber) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CUSTOMER_PROFILE_NOT_FOUND",
                        "Customer profile was not found."));
        String documentHash = sensitiveDataHasher.hash(request.getDocNumber());
        if (customer.getDocumentNumberHash() != null
                && !customer.getDocumentNumberHash().equals(documentHash)
                && applicationRepository.existsByCustomerId(customer.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "IDENTITY_DOCUMENT_LOCKED",
                    "Identity document cannot be changed after an application has been submitted.");
        }

        DocumentVerificationClient.VerificationResult verification =
                documentVerificationClient.verify(request.getDocType(), request.getDocNumber());
        if (!verification.isVerified()) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "DOCUMENT_VERIFICATION_FAILED",
                    verification.getMessage());
        }
        if (customerRepository.existsByDocumentNumberHash(documentHash)
                && !documentHash.equals(customer.getDocumentNumberHash())) {
            throw new ApiException(HttpStatus.CONFLICT, "DOCUMENT_ALREADY_EXISTS",
                    "This identity document is already associated with another profile.");
        }

        customer.setEmployerName(request.getEmployerName().trim());
        customer.setEmploymentType(request.getEmploymentType());
        customer.setAnnualSalary(request.getAnnualSalary());
        customer.setSalaryCurrency(request.getSalaryCurrency());
        customer.setExistingCardCount(request.getExistingCardCount());
        customer.setDocumentType(request.getDocType());
        customer.setDocumentNumberHash(documentHash);
        customer.setDocumentNumberMasked(CardNumberMasker.maskDocument(request.getDocNumber()));
        customerRepository.save(customer);
        auditLogService.record(customer.getUser(), "CUSTOMER", customer.getId().toString(),
                AuditAction.DOCUMENT_VERIFIED, "Mock identity document verification succeeded.");

        CreditScore score = creditRatingService.getOrCalculate(customer);
        auditLogService.record(customer.getUser(), "CREDIT_SCORE", score.getId().toString(),
                AuditAction.SCORE_CALCULATED, "Credit score evaluated for application.");
        CreditCardApplication application = new CreditCardApplication();
        application.setCustomer(customer);
        application.setScoreAtDecision(score.getScore());
        application.setStatus(score.getScore() == 50
                ? ApplicationStatus.MORE_DOCS_REQUIRED : ApplicationStatus.APPROVED);
        application.setDecisionMessage(decisionMessage(score.getScore()));
        application = applicationRepository.save(application);

        ApplicationResponse response = toResponse(application);
        if (application.getStatus() == ApplicationStatus.APPROVED) {
            String defaultPin = pinGenerator.generate();
            CreditCard card = new CreditCard();
            card.setApplication(application);
            card.setCardNumber(generateUniqueCardNumber(attemptedCardNumber));
            card.setPinHash(passwordEncoder.encode(defaultPin));
            card.setPinChanged(false);
            if (score.getScore() == 500) {
                card.setCardType(CardType.PLATINUM);
                card.setCreditLimit(new BigDecimal("40000.00"));
            } else if (score.getScore() == 300) {
                card.setCardType(CardType.GOLD);
                card.setCreditLimit(new BigDecimal("20000.00"));
            } else {
                card.setCardType(CardType.VISA);
                card.setCreditLimit(new BigDecimal("10000.00"));
            }
            card.setCurrency("USD");
            card = creditCardRepository.saveAndFlush(card);
            auditLogService.record(customer.getUser(), "CREDIT_CARD", card.getId().toString(),
                    AuditAction.CARD_GENERATED, "Simulated card issued.");
            response.setCard(toIssueResponse(card, defaultPin));
        }

        auditLogService.record(customer.getUser(), "APPLICATION", application.getId().toString(),
                AuditAction.APPLICATION_SUBMITTED, "Application submitted and decision recorded.");
        return response;
    }

    @Transactional(readOnly = true)
    public PageResponse<ApplicationResponse> getHistory(Long userId, Pageable pageable) {
        Customer customer = findCustomer(userId);
        Page<ApplicationResponse> page = applicationRepository.findByCustomerId(customer.getId(), pageable)
                .map(ApplicationService::toResponse);
        return PageResponse.from(page);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getLatest(Long userId) {
        Customer customer = findCustomer(userId);
        CreditCardApplication application = applicationRepository
                .findFirstByCustomerIdOrderByCreatedAtDesc(customer.getId())
                .orElseThrow(() -> applicationNotFound());
        return toResponse(application);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getApplication(Long userId, Long applicationId) {
        Customer customer = findCustomer(userId);
        CreditCardApplication application = applicationRepository.findByIdAndCustomerId(applicationId, customer.getId())
                .orElseThrow(() -> applicationNotFound());
        return toResponse(application);
    }

    @Transactional(readOnly = true)
    public ApplicationStatusResponse getStatus(Long userId, Long applicationId) {
        CreditCardApplication application = getOwnedApplication(userId, applicationId);
        ApplicationStatusResponse status = new ApplicationStatusResponse();
        status.setApplicationId(application.getId());
        status.setStatus(application.getStatus());
        status.setDecisionMessage(application.getDecisionMessage());
        status.setUpdatedAt(application.getUpdatedAt());
        return status;
    }

    @Transactional(readOnly = true)
    public CreditCardApplication getOwnedApplication(Long userId, Long applicationId) {
        Customer customer = findCustomer(userId);
        return applicationRepository.findByIdAndCustomerId(applicationId, customer.getId())
                .orElseThrow(() -> applicationNotFound());
    }

    private Customer findCustomer(Long userId) {
        return customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CUSTOMER_PROFILE_NOT_FOUND",
                        "Customer profile was not found."));
    }

    private String generateUniqueCardNumber(AtomicReference<String> attemptedCardNumber) {
        String candidate = cardNumberGenerator.generate();
        attemptedCardNumber.set(candidate);
        if (!cardNumberValidator.isValid(candidate)) {
            throw new IllegalStateException("Card number generator produced an invalid simulated card number.");
        }
        if (creditCardRepository.existsByCardNumber(candidate)) {
            throw new CardNumberCollisionException();
        }
        return candidate;
    }

    private static final class CardNumberCollisionException extends RuntimeException {
    }

    private static String decisionMessage(int score) {
        if (score == 500) {
            return "Your Platinum card has been approved.";
        }
        if (score == 300) {
            return "Your Gold card has been approved.";
        }
        if (score == 150) {
            return "Your Visa card has been approved.";
        }
        return "Additional documents are required to process your application.";
    }

    private static ApplicationResponse toResponse(CreditCardApplication application) {
        ApplicationResponse response = new ApplicationResponse();
        response.setApplicationId(application.getId());
        response.setCustomerId(application.getCustomer().getId());
        response.setStatus(application.getStatus());
        response.setCreditScore(application.getScoreAtDecision());
        response.setDecisionMessage(application.getDecisionMessage());
        response.setCreatedAt(application.getCreatedAt());
        CreditCard card = application.getCard();
        if (card != null) {
            ApplicationResponse.CardIssueResponse safeCard = new ApplicationResponse.CardIssueResponse();
            safeCard.setCardId(card.getId());
            safeCard.setCardNumberMasked(CardNumberMasker.mask(card.getCardNumber()));
            safeCard.setCardType(card.getCardType());
            safeCard.setCreditLimit(card.getCreditLimit());
            safeCard.setCurrency(card.getCurrency());
            safeCard.setPinChanged(card.isPinChanged());
            safeCard.setIssuedAt(card.getCreatedAt());
            response.setCard(safeCard);
        }
        return response;
    }

    private static ApplicationResponse.CardIssueResponse toIssueResponse(CreditCard card, String defaultPin) {
        ApplicationResponse.CardIssueResponse response = new ApplicationResponse.CardIssueResponse();
        response.setCardId(card.getId());
        response.setCardNumberMasked(CardNumberMasker.mask(card.getCardNumber()));
        response.setCardType(card.getCardType());
        response.setCreditLimit(card.getCreditLimit());
        response.setCurrency(card.getCurrency());
        response.setPinChanged(card.isPinChanged());
        response.setIssuedAt(card.getCreatedAt());
        response.setCardNumber(card.getCardNumber());
        response.setDefaultPin(defaultPin);
        return response;
    }

    private ApiException applicationNotFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "APPLICATION_NOT_FOUND", "Application was not found.");
    }
}
