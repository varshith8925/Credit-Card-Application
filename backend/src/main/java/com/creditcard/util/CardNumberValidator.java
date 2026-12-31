package com.creditcard.util;

import org.springframework.stereotype.Component;

@Component
public class CardNumberValidator {
    private static final int EXPECTED_LENGTH = 16;

    public boolean isValid(String cardNumber) {
        if (cardNumber == null || cardNumber.length() != EXPECTED_LENGTH) {
            return false;
        }

        int checksum = 0;
        boolean doubleDigit = false;
        for (int index = cardNumber.length() - 1; index >= 0; index--) {
            char character = cardNumber.charAt(index);
            if (character < '0' || character > '9') {
                return false;
            }
            int digit = character - '0';
            if (doubleDigit) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }
            checksum += digit;
            doubleDigit = !doubleDigit;
        }
        return checksum % 10 == 0;
    }
}
