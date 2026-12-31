package com.creditcard.util;

import java.security.SecureRandom;
import org.springframework.stereotype.Component;

@Component
public class CardNumberGenerator {
    private static final String SIMULATED_PREFIX = "999999";
    private static final int NUMBER_LENGTH = 16;

    private final SecureRandom secureRandom = new SecureRandom();

    public String generate() {
        StringBuilder number = new StringBuilder(SIMULATED_PREFIX);
        for (int index = SIMULATED_PREFIX.length(); index < NUMBER_LENGTH - 1; index++) {
            number.append(secureRandom.nextInt(10));
        }
        number.append(calculateCheckDigit(number));
        return number.toString();
    }

    private static int calculateCheckDigit(CharSequence firstFifteenDigits) {
        int sum = 0;
        boolean doubleDigit = true;
        for (int index = firstFifteenDigits.length() - 1; index >= 0; index--) {
            int digit = firstFifteenDigits.charAt(index) - '0';
            if (doubleDigit) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }
            sum += digit;
            doubleDigit = !doubleDigit;
        }
        return (10 - sum % 10) % 10;
    }
}
