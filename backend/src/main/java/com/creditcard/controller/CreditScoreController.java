package com.creditcard.controller;

import com.creditcard.dto.response.ScoreResponse;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.service.CreditScoreService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class CreditScoreController {
    private final CreditScoreService creditScoreService;

    public CreditScoreController(CreditScoreService creditScoreService) {
        this.creditScoreService = creditScoreService;
    }

    @GetMapping("/credit-scores/me")
    public ScoreResponse ownScore(@AuthenticationPrincipal CustomUserDetails principal) {
        return creditScoreService.getOwnScore(principal.getId());
    }

    @GetMapping("/applications/{applicationId}/credit-score")
    public ScoreResponse applicationScore(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long applicationId) {
        return creditScoreService.getApplicationScore(principal.getId(), applicationId);
    }
}
