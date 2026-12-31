package com.creditcard.controller;

import com.creditcard.dto.request.ProfileRequest;
import com.creditcard.dto.response.ProfileResponse;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {
    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @PostMapping("/profile")
    public ResponseEntity<ProfileResponse> createProfile(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ProfileRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customerService.createProfile(principal.getId(), request));
    }

    @GetMapping("/me")
    public ProfileResponse getProfile(@AuthenticationPrincipal CustomUserDetails principal) {
        return customerService.getProfile(principal.getId());
    }

    @PutMapping("/me")
    public ProfileResponse updateProfile(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ProfileRequest request) {
        return customerService.updateProfile(principal.getId(), request);
    }
}
