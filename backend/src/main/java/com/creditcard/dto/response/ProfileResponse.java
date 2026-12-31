package com.creditcard.dto.response;

import com.creditcard.enums.DocumentType;
import com.creditcard.enums.EmploymentType;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ProfileResponse {
    private Long customerId;
    private Long userId;
    private String fullName;
    private String email;
    private String phone;
    private String employerName;
    private EmploymentType employmentType;
    private BigDecimal annualSalary;
    private String salaryCurrency;
    private Integer existingCardCount;
    private DocumentType docType;
    private String docNumberMasked;
    private boolean profileCompleted;
    private Instant createdAt;
}
