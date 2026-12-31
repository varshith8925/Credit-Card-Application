package com.creditcard.service;

import com.creditcard.dto.response.AdminApplicationResponse;
import com.creditcard.dto.response.AdminCardResponse;
import com.creditcard.dto.response.CardResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.dto.response.ProfileResponse;
import com.creditcard.dto.response.ScoreResponse;
import com.creditcard.entity.CreditCard;
import com.creditcard.entity.CreditCardApplication;
import com.creditcard.entity.CreditScore;
import com.creditcard.entity.Customer;
import com.creditcard.enums.ApplicationStatus;
import com.creditcard.enums.CardType;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.ApplicationRepository;
import com.creditcard.repository.CreditCardRepository;
import com.creditcard.repository.CreditScoreRepository;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.util.CardNumberMasker;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminMonitoringService {
    private final CustomerRepository customerRepository;
    private final ApplicationRepository applicationRepository;
    private final CreditCardRepository creditCardRepository;
    private final CreditScoreRepository creditScoreRepository;

    public AdminMonitoringService(
            CustomerRepository customerRepository,
            ApplicationRepository applicationRepository,
            CreditCardRepository creditCardRepository,
            CreditScoreRepository creditScoreRepository) {
        this.customerRepository = customerRepository;
        this.applicationRepository = applicationRepository;
        this.creditCardRepository = creditCardRepository;
        this.creditScoreRepository = creditScoreRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProfileResponse> getCustomers(String search, Pageable pageable) {
        Page<Customer> customers = search == null || search.isBlank()
                ? customerRepository.findAll(pageable)
                : customerRepository.searchCustomers(search.trim(), pageable);
        return PageResponse.from(customers.map(this::toProfileResponse));
    }

    @Transactional(readOnly = true)
    public ProfileResponse getCustomer(Long customerId) {
        return customerRepository.findById(customerId).map(this::toProfileResponse)
                .orElseThrow(() -> notFound("CUSTOMER_NOT_FOUND", "Customer was not found."));
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminApplicationResponse> getCustomerApplications(Long customerId, Pageable pageable) {
        if (!customerRepository.existsById(customerId)) {
            throw notFound("CUSTOMER_NOT_FOUND", "Customer was not found.");
        }
        return PageResponse.from(applicationRepository.findByCustomerId(customerId, pageable)
                .map(this::toAdminApplication));
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminApplicationResponse> searchApplications(
            ApplicationStatus status, Long customerId, LocalDate from, LocalDate to,
            String search, Pageable pageable) {
        validateDateRange(from, to);
        Instant fromTime = from == null ? null : from.atStartOfDay().toInstant(ZoneOffset.UTC);
        Instant toTime = to == null ? null : to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC);
        String normalizedSearch = search == null || search.isBlank() ? null : search.trim();
        Long applicationId = parseId(normalizedSearch);
        return PageResponse.from(applicationRepository.searchApplications(
                status, customerId, fromTime, toTime, normalizedSearch, applicationId, pageable)
                .map(this::toAdminApplication));
    }

    @Transactional(readOnly = true)
    public AdminApplicationResponse getApplication(Long applicationId) {
        return applicationRepository.findById(applicationId).map(this::toAdminApplication)
                .orElseThrow(() -> notFound("APPLICATION_NOT_FOUND", "Application was not found."));
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminCardResponse> getCards(CardType cardType, Pageable pageable) {
        Page<CreditCard> cards = cardType == null
                ? creditCardRepository.findAll(pageable)
                : creditCardRepository.findByCardType(cardType, pageable);
        return PageResponse.from(cards.map(this::toAdminCard));
    }

    @Transactional(readOnly = true)
    public AdminCardResponse getCard(Long cardId) {
        return creditCardRepository.findById(cardId).map(this::toAdminCard)
                .orElseThrow(() -> notFound("CARD_NOT_FOUND", "Card was not found."));
    }

    @Transactional(readOnly = true)
    public PageResponse<ScoreResponse> getScores(Pageable pageable) {
        return PageResponse.from(creditScoreRepository.findAll(pageable).map(score -> {
            ScoreResponse response = new ScoreResponse();
            Customer customer = score.getCustomer();
            response.setCustomerId(customer.getId());
            response.setScore(score.getScore());
            response.setCalculatedAt(score.getCalculatedAt());
            response.setSource(score.getSource());
            response.setDocNumberMasked(customer.getDocumentNumberMasked());
            return response;
        }));
    }

    private ProfileResponse toProfileResponse(Customer customer) {
        ProfileResponse response = new ProfileResponse();
        response.setCustomerId(customer.getId());
        response.setUserId(customer.getUser().getId());
        response.setFullName(customer.getUser().getFullName());
        response.setEmail(customer.getUser().getEmail());
        response.setPhone(customer.getPhone());
        response.setEmployerName(customer.getEmployerName());
        response.setEmploymentType(customer.getEmploymentType());
        response.setAnnualSalary(customer.getAnnualSalary());
        response.setSalaryCurrency(customer.getSalaryCurrency());
        response.setExistingCardCount(customer.getExistingCardCount());
        response.setDocType(customer.getDocumentType());
        response.setDocNumberMasked(customer.getDocumentNumberMasked());
        response.setProfileCompleted(customer.getPhone() != null);
        response.setCreatedAt(customer.getCreatedAt());
        return response;
    }

    private AdminApplicationResponse toAdminApplication(CreditCardApplication application) {
        Customer customer = application.getCustomer();
        AdminApplicationResponse response = new AdminApplicationResponse();
        response.setApplicationId(application.getId());
        response.setCustomerId(customer.getId());
        response.setCustomerName(customer.getUser().getFullName());
        response.setCustomerEmail(customer.getUser().getEmail());
        response.setStatus(application.getStatus());
        response.setCreditScore(application.getScoreAtDecision());
        response.setDecisionMessage(application.getDecisionMessage());
        response.setEmployerName(customer.getEmployerName());
        response.setEmploymentType(customer.getEmploymentType());
        response.setAnnualSalary(customer.getAnnualSalary());
        response.setSalaryCurrency(customer.getSalaryCurrency());
        response.setExistingCardCount(customer.getExistingCardCount());
        response.setDocType(customer.getDocumentType());
        response.setDocNumberMasked(customer.getDocumentNumberMasked());
        response.setCreatedAt(application.getCreatedAt());
        response.setUpdatedAt(application.getUpdatedAt());
        CreditCard card = application.getCard();
        if (card != null) {
            response.setCard(toCardResponse(card));
        }
        return response;
    }

    private AdminCardResponse toAdminCard(CreditCard card) {
        AdminCardResponse response = new AdminCardResponse();
        copyCardFields(card, response);
        response.setCustomerId(card.getApplication().getCustomer().getId());
        response.setApplicationId(card.getApplication().getId());
        return response;
    }

    private static CardResponse toCardResponse(CreditCard card) {
        CardResponse response = new CardResponse();
        copyCardFields(card, response);
        return response;
    }

    private static void copyCardFields(CreditCard card, CardResponse response) {
        response.setCardId(card.getId());
        response.setCardNumberMasked(CardNumberMasker.mask(card.getCardNumber()));
        response.setCardType(card.getCardType());
        response.setCreditLimit(card.getCreditLimit());
        response.setCurrency(card.getCurrency());
        response.setPinChanged(card.isPinChanged());
        response.setIssuedAt(card.getCreatedAt());
    }

    private void validateDateRange(LocalDate from, LocalDate to) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED",
                    "The from date must be on or before the to date.");
        }
    }

    private Long parseId(String search) {
        if (search == null || !search.matches("[0-9]+")) {
            return null;
        }
        try {
            return Long.valueOf(search);
        } catch (NumberFormatException exception) {
            return null;
        }
    }

    private ApiException notFound(String code, String message) {
        return new ApiException(HttpStatus.NOT_FOUND, code, message);
    }
}
