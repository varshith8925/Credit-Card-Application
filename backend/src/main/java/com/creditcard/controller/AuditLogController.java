package com.creditcard.controller;

import com.creditcard.dto.response.AuditLogResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.enums.AuditAction;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.service.AuditQueryService;
import com.creditcard.util.PageableSupport;
import java.time.LocalDate;
import java.time.ZoneOffset;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class AuditLogController {
    private final AuditQueryService auditQueryService;

    public AuditLogController(AuditQueryService auditQueryService) {
        this.auditQueryService = auditQueryService;
    }

    @GetMapping("/audit-logs/me")
    public PageResponse<AuditLogResponse> ownLogs(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PageableDefault(size = 10, sort = "timestamp", direction = Sort.Direction.DESC) Pageable pageable) {
        return auditQueryService.getOwnLogs(principal.getId(), PageableSupport.cap(pageable));
    }

    @GetMapping("/admin/audit-logs")
    public PageResponse<AuditLogResponse> adminLogs(
            @RequestParam(required = false) AuditAction action,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) Long actorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @PageableDefault(size = 10, sort = "timestamp", direction = Sort.Direction.DESC) Pageable pageable) {
        return auditQueryService.searchLogs(action, entityType, actorId,
                from == null ? null : from.atStartOfDay().toInstant(ZoneOffset.UTC),
                to == null ? null : to.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC),
                PageableSupport.cap(pageable));
    }

    @GetMapping("/admin/audit-logs/{auditId}")
    public AuditLogResponse auditDetails(@PathVariable Long auditId) {
        return auditQueryService.getLog(auditId);
    }
}
