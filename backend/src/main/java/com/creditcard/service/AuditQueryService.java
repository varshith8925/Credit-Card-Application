package com.creditcard.service;

import com.creditcard.dto.response.AuditLogResponse;
import com.creditcard.dto.response.PageResponse;
import com.creditcard.entity.AuditLog;
import com.creditcard.enums.AuditAction;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.AuditLogRepository;
import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditQueryService {
    private final AuditLogRepository auditLogRepository;

    public AuditQueryService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> getOwnLogs(Long userId, Pageable pageable) {
        return PageResponse.from(auditLogRepository.findByActorId(userId, pageable).map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> searchLogs(
            AuditAction action, String entityType, Long actorId,
            Instant fromTime, Instant toTime, Pageable pageable) {
        return PageResponse.from(auditLogRepository.searchLogs(
                action, entityType, actorId, fromTime, toTime, pageable).map(this::toResponse));
    }

    @Transactional(readOnly = true)
    public AuditLogResponse getLog(Long id) {
        return auditLogRepository.findById(id).map(this::toResponse)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "AUDIT_LOG_NOT_FOUND",
                        "Audit event was not found."));
    }

    private AuditLogResponse toResponse(AuditLog log) {
        AuditLogResponse response = new AuditLogResponse();
        response.setId(log.getId());
        response.setActorUserId(log.getActor() == null ? null : log.getActor().getId());
        response.setEntityType(log.getEntityType());
        response.setEntityId(log.getEntityId());
        response.setAction(log.getAction());
        response.setDetails(log.getDetails());
        response.setTimestamp(log.getTimestamp());
        return response;
    }
}
