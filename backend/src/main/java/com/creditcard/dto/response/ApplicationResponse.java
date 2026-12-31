package com.creditcard.dto.response;

import com.creditcard.enums.ApplicationStatus;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ApplicationResponse {
    private Long applicationId;
    private Long customerId;
    private ApplicationStatus status;
    private int creditScore;
    private String decisionMessage;
    private CardIssueResponse card;
    private Instant createdAt;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class CardIssueResponse extends CardResponse {
        private String cardNumber;
        private String defaultPin;
    }
}
