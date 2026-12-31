package com.creditcard.service;

import com.creditcard.dto.response.CardResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.dto.response.PinStatusResponse;
import com.creditcard.entity.CreditCard;
import com.creditcard.entity.Customer;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.CreditCardRepository;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.util.CardNumberMasker;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CardService {
    private final CustomerRepository customerRepository;
    private final CreditCardRepository creditCardRepository;

    public CardService(CustomerRepository customerRepository, CreditCardRepository creditCardRepository) {
        this.customerRepository = customerRepository;
        this.creditCardRepository = creditCardRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<CardResponse> getCards(Long userId, Pageable pageable) {
        Customer customer = findCustomer(userId);
        Page<CardResponse> cards = creditCardRepository.findByApplicationCustomerId(customer.getId(), pageable)
                .map(CardService::toResponse);
        return PageResponse.from(cards);
    }

    @Transactional(readOnly = true)
    public CardResponse getCard(Long userId, Long cardId) {
        Customer customer = findCustomer(userId);
        return creditCardRepository.findByIdAndApplicationCustomerId(cardId, customer.getId())
                .map(CardService::toResponse)
                .orElseThrow(this::cardNotFound);
    }

    @Transactional(readOnly = true)
    public PinStatusResponse getPinStatus(Long userId, Long cardId) {
        Customer customer = findCustomer(userId);
        CreditCard card = creditCardRepository.findByIdAndApplicationCustomerId(cardId, customer.getId())
                .orElseThrow(this::cardNotFound);
        String status = card.getLockedUntil() != null && card.getLockedUntil().isAfter(java.time.Instant.now())
                ? "TEMPORARILY_LOCKED"
                : card.isPinChanged() ? "PIN_CONFIGURED" : "PIN_SETUP_REQUIRED";
        return new PinStatusResponse(card.getId(), card.isPinChanged(), status);
    }

    private Customer findCustomer(Long userId) {
        return customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CUSTOMER_PROFILE_NOT_FOUND",
                        "Customer profile was not found."));
    }

    private ApiException cardNotFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "CARD_NOT_FOUND", "Card was not found.");
    }

    private static CardResponse toResponse(CreditCard card) {
        CardResponse response = new CardResponse();
        response.setCardId(card.getId());
        response.setCardNumberMasked(CardNumberMasker.mask(card.getCardNumber()));
        response.setCardType(card.getCardType());
        response.setCreditLimit(card.getCreditLimit());
        response.setCurrency(card.getCurrency());
        response.setPinChanged(card.isPinChanged());
        response.setIssuedAt(card.getCreatedAt());
        return response;
    }
}
