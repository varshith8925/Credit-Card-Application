package com.creditcard.controller;

import com.creditcard.dto.request.ChangePinRequest;
import com.creditcard.dto.response.PinChangeResponse;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.service.PinManagementService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/cards")
public class PinController {
    private final PinManagementService pinManagementService;

    public PinController(PinManagementService pinManagementService) {
        this.pinManagementService = pinManagementService;
    }

    @PostMapping("/change-pin")
    public PinChangeResponse changePin(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ChangePinRequest request) {
        return pinManagementService.changePin(principal.getId(), request);
    }
}
