package com.creditcard.service;

import com.creditcard.config.SecurityProperties;
import com.creditcard.dto.request.ChangePinRequest;
import com.creditcard.dto.response.PinChangeResponse;
import com.creditcard.entity.CreditCard;
import com.creditcard.entity.Customer;
import com.creditcard.enums.AuditAction;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.CreditCardRepository;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.util.CardNumberMasker;
import com.creditcard.util.CardNumberValidator;
import com.creditcard.util.SensitiveDataHasher;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PinManagementService {
    private final CustomerRepository customerRepository;
    private final CreditCardRepository creditCardRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecurityProperties securityProperties;
    private final AuditLogService auditLogService;
    private final SensitiveDataHasher sensitiveDataHasher;
    private final CardNumberValidator cardNumberValidator;

    public PinManagementService(
            CustomerRepository customerRepository,
            CreditCardRepository creditCardRepository,
            PasswordEncoder passwordEncoder,
            SecurityProperties securityProperties,
            AuditLogService auditLogService,
            SensitiveDataHasher sensitiveDataHasher,
            CardNumberValidator cardNumberValidator) {
        this.customerRepository = customerRepository;
        this.creditCardRepository = creditCardRepository;
        this.passwordEncoder = passwordEncoder;
        this.securityProperties = securityProperties;
        this.auditLogService = auditLogService;
        this.sensitiveDataHasher = sensitiveDataHasher;
        this.cardNumberValidator = cardNumberValidator;
    }

    @Transactional(noRollbackFor = ApiException.class)
    public PinChangeResponse changePin(Long userId, ChangePinRequest request) {
        if (!cardNumberValidator.isValid(request.getCardNumber())) {
            throw invalidPinDetails();
        }
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CUSTOMER_PROFILE_NOT_FOUND",
                        "Customer profile was not found."));
        CreditCard card = creditCardRepository.findByCardNumber(request.getCardNumber())
                .orElseThrow(this::invalidPinDetails);
        card = creditCardRepository.findOwnedByIdForUpdate(card.getId(), customer.getId())
                .orElseThrow(this::invalidPinDetails);

        Instant now = Instant.now();
        if (card.getLockedUntil() != null && card.getLockedUntil().isAfter(now)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "PIN_TEMPORARILY_LOCKED",
                    "PIN setup is temporarily locked. Please try again later.");
        }
        if (card.getLockedUntil() != null && !card.getLockedUntil().isAfter(now)) {
            card.setLockedUntil(null);
            card.setFailedPinAttempts(0);
        }
        if (card.isPinChanged()) {
            throw new ApiException(HttpStatus.CONFLICT, "PIN_ALREADY_CHANGED", "PIN setup has already been completed.");
        }

        boolean pinMatches = passwordEncoder.matches(request.getFirstTimePin(), card.getPinHash());
        boolean documentMatches = sensitiveDataHasher.matches(
                request.getDocNumber(), customer.getDocumentNumberHash());
        boolean confirmationMatches = request.getNewPin().equals(request.getConfirmPin());
        boolean newPinDiffers = !passwordEncoder.matches(request.getNewPin(), card.getPinHash());
        if (!(pinMatches & documentMatches & confirmationMatches & newPinDiffers)) {
            recordFailedAttempt(card, customer);
            throw invalidPinDetails();
        }

        card.setPinHash(passwordEncoder.encode(request.getNewPin()));
        card.setPinChanged(true);
        card.setPinChangedAt(now);
        card.setFailedPinAttempts(0);
        card.setLockedUntil(null);
        creditCardRepository.save(card);
        auditLogService.record(customer.getUser(), "CREDIT_CARD", card.getId().toString(),
                AuditAction.PIN_CHANGED, "First-time PIN changed successfully.");
        return new PinChangeResponse("SUCCESS", "Your PIN has been updated successfully.", card.getId(),
                CardNumberMasker.mask(card.getCardNumber()), true, now);
    }

    private void recordFailedAttempt(CreditCard card, Customer customer) {
        int attempts = card.getFailedPinAttempts() + 1;
        card.setFailedPinAttempts(attempts);
        if (attempts >= securityProperties.getPinFailedAttemptLimit()) {
            card.setLockedUntil(Instant.now().plus(securityProperties.getPinLockoutMinutes(), ChronoUnit.MINUTES));
        }
        creditCardRepository.save(card);
        auditLogService.record(customer.getUser(), "CREDIT_CARD", card.getId().toString(),
                AuditAction.PIN_CHANGE_FAILED, "PIN setup credential verification failed.");
        if (card.getLockedUntil() != null && card.getLockedUntil().isAfter(Instant.now())) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "PIN_TEMPORARILY_LOCKED",
                    "PIN setup is temporarily locked. Please try again later.");
        }
    }

    private ApiException invalidPinDetails() {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_PIN_DETAILS",
                "PIN setup details could not be verified.");
    }
}
