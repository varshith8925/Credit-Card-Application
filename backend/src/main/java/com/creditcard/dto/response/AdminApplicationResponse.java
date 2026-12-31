package com.creditcard.dto.response;

import com.creditcard.enums.ApplicationStatus;
import com.creditcard.enums.EmploymentType;
import com.creditcard.enums.DocumentType;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AdminApplicationResponse {
    private Long applicationId;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private ApplicationStatus status;
    private int creditScore;
    private String decisionMessage;
    private String employerName;
    private EmploymentType employmentType;
    private BigDecimal annualSalary;
    private String salaryCurrency;
    private Integer existingCardCount;
    private DocumentType docType;
    private String docNumberMasked;
    private CardResponse card;
    private Instant createdAt;
    private Instant updatedAt;
}
