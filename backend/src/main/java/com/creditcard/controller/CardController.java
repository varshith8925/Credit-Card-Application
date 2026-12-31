package com.creditcard.controller;

import com.creditcard.dto.response.CardResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.dto.response.PinStatusResponse;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.service.CardService;
import com.creditcard.util.PageableSupport;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/cards")
public class CardController {
    private final CardService cardService;

    public CardController(CardService cardService) {
        this.cardService = cardService;
    }

    @GetMapping("/me")
    public PageResponse<CardResponse> cards(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return cardService.getCards(principal.getId(), PageableSupport.cap(pageable));
    }

    @GetMapping("/{cardId}/pin-status")
    public PinStatusResponse pinStatus(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long cardId) {
        return cardService.getPinStatus(principal.getId(), cardId);
    }

    @GetMapping("/{cardId}")
    public CardResponse card(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long cardId) {
        return cardService.getCard(principal.getId(), cardId);
    }
}
