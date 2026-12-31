package com.creditcard.dto.response;

import com.creditcard.enums.AuditAction;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AuditLogResponse {
    private Long id;
    private Long actorUserId;
    private String entityType;
    private String entityId;
    private AuditAction action;
    private String details;
    private Instant timestamp;
}
