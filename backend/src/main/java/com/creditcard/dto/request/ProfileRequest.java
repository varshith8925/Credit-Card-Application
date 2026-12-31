package com.creditcard.dto.request;

import com.creditcard.enums.DocumentType;
import com.creditcard.enums.EmploymentType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ProfileRequest {
    @NotBlank
    @Pattern(regexp = "^\\+?[0-9]{7,15}$", message = "Phone must contain 7 to 15 digits.")
    private String phone;

    @NotBlank
    @Size(max = 120)
    private String employerName;

    @NotNull
    private EmploymentType employmentType;

    @NotNull
    @DecimalMin(value = "0.01", message = "Annual salary must be greater than zero.")
    private BigDecimal annualSalary;

    @NotBlank
    @Pattern(regexp = "USD", message = "Salary currency must be USD.")
    private String salaryCurrency = "USD";

    @NotNull
    @Min(0)
    private Integer existingCardCount;

    @NotNull
    private DocumentType docType;

    @NotBlank
    @Pattern(regexp = "^[A-Z]{5}[0-9]{4}[A-Z]$", message = "PAN must match the required format.")
    private String docNumber;
}
