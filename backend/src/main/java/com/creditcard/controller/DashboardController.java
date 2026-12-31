package com.creditcard.controller;

import com.creditcard.dto.response.AdminDashboardResponse;
import com.creditcard.dto.response.CustomerDashboardResponse;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.service.DashboardService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class DashboardController {
    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/dashboard/me")
    public CustomerDashboardResponse customerDashboard(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return dashboardService.getCustomerDashboard(principal.getId());
    }

    @GetMapping("/admin/dashboard")
    public AdminDashboardResponse adminDashboard() {
        return dashboardService.getAdminDashboard();
    }
}
