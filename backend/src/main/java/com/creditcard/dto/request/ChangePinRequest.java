package com.creditcard.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ChangePinRequest {
    @NotBlank
    @Pattern(regexp = "^[0-9]{16}$", message = "Card number must contain 16 digits.")
    private String cardNumber;

    @NotBlank
    @Pattern(regexp = "^[0-9]{4}$", message = "PIN must contain exactly four digits.")
    private String firstTimePin;

    @NotBlank
    @Pattern(regexp = "^[A-Z]{5}[0-9]{4}[A-Z]$", message = "Document number is invalid.")
    private String docNumber;

    @NotBlank
    @Pattern(regexp = "^[0-9]{4}$", message = "New PIN must contain exactly four digits.")
    private String newPin;

    @NotBlank
    @Pattern(regexp = "^[0-9]{4}$", message = "PIN confirmation must contain exactly four digits.")
    private String confirmPin;
}
