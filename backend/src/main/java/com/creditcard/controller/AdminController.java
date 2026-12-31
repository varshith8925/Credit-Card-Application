package com.creditcard.controller;

import com.creditcard.dto.response.AdminApplicationResponse;
import com.creditcard.dto.response.AdminCardResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.dto.response.ProfileResponse;
import com.creditcard.dto.response.ScoreResponse;
import com.creditcard.enums.ApplicationStatus;
import com.creditcard.enums.CardType;
import com.creditcard.service.AdminMonitoringService;
import com.creditcard.util.PageableSupport;
import java.time.LocalDate;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final AdminMonitoringService adminMonitoringService;

    public AdminController(AdminMonitoringService adminMonitoringService) {
        this.adminMonitoringService = adminMonitoringService;
    }

    @GetMapping("/customers")
    public PageResponse<ProfileResponse> customers(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return adminMonitoringService.getCustomers(search, PageableSupport.cap(pageable));
    }

    @GetMapping("/customers/{customerId}")
    public ProfileResponse customer(@PathVariable Long customerId) {
        return adminMonitoringService.getCustomer(customerId);
    }

    @GetMapping("/customers/{customerId}/applications")
    public PageResponse<AdminApplicationResponse> customerApplications(
            @PathVariable Long customerId,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return adminMonitoringService.getCustomerApplications(customerId, PageableSupport.cap(pageable));
    }

    @GetMapping("/applications")
    public PageResponse<AdminApplicationResponse> applications(
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return adminMonitoringService.searchApplications(status, customerId, from, to, search,
                PageableSupport.cap(pageable));
    }

    @GetMapping("/applications/{applicationId}")
    public AdminApplicationResponse application(@PathVariable Long applicationId) {
        return adminMonitoringService.getApplication(applicationId);
    }

    @GetMapping("/cards")
    public PageResponse<AdminCardResponse> cards(
            @RequestParam(required = false) CardType cardType,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return adminMonitoringService.getCards(cardType, PageableSupport.cap(pageable));
    }

    @GetMapping("/cards/{cardId}")
    public AdminCardResponse card(@PathVariable Long cardId) {
        return adminMonitoringService.getCard(cardId);
    }

    @GetMapping("/credit-scores")
    public PageResponse<ScoreResponse> scores(
            @PageableDefault(size = 10, sort = "calculatedAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return adminMonitoringService.getScores(PageableSupport.cap(pageable));
    }
}
