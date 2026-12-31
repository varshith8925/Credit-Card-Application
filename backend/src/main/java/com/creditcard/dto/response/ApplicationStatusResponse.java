package com.creditcard.dto.response;

import com.creditcard.enums.ApplicationStatus;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ApplicationStatusResponse {
    private Long applicationId;
    private ApplicationStatus status;
    private String decisionMessage;
    private Instant updatedAt;
}
