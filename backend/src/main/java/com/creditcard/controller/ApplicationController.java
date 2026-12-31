package com.creditcard.controller;

import com.creditcard.dto.request.ApplicationRequest;
import com.creditcard.dto.response.ApplicationResponse;
import com.creditcard.dto.response.ApplicationStatusResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.service.ApplicationService;
import com.creditcard.util.PageableSupport;
import jakarta.validation.Valid;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/applications")
public class ApplicationController {
    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    public ResponseEntity<ApplicationResponse> submit(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ApplicationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.submit(principal.getId(), request));
    }

    @GetMapping("/me")
    public PageResponse<ApplicationResponse> history(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return applicationService.getHistory(principal.getId(), PageableSupport.cap(pageable));
    }

    @GetMapping("/me/latest")
    public ApplicationResponse latest(@AuthenticationPrincipal CustomUserDetails principal) {
        return applicationService.getLatest(principal.getId());
    }

    @GetMapping("/{applicationId}/status")
    public ApplicationStatusResponse status(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long applicationId) {
        return applicationService.getStatus(principal.getId(), applicationId);
    }

    @GetMapping("/{applicationId}")
    public ApplicationResponse details(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long applicationId) {
        return applicationService.getApplication(principal.getId(), applicationId);
    }
}
