package com.creditcard.service;

import com.creditcard.entity.AuditLog;
import com.creditcard.entity.User;
import com.creditcard.enums.AuditAction;
import com.creditcard.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {
    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void record(User actor, String entityType, String entityId, AuditAction action, String details) {
        AuditLog event = new AuditLog();
        event.setActor(actor);
        event.setEntityType(entityType);
        event.setEntityId(entityId);
        event.setAction(action);
        event.setDetails(details);
        auditLogRepository.save(event);
    }
}
