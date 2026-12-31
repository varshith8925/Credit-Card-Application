package com.creditcard.util;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class CardNumberValidatorTest {
    private final CardNumberValidator validator = new CardNumberValidator();

    @Test
    void acceptsAValidSixteenDigitLuhnNumber() {
        assertTrue(validator.isValid("4111111111111111"));
    }

    @Test
    void rejectsAnInvalidChecksum() {
        assertFalse(validator.isValid("4111111111111112"));
    }

    @Test
    void rejectsIncorrectLengths() {
        assertFalse(validator.isValid("411111111111111"));
        assertFalse(validator.isValid("41111111111111111"));
    }

    @Test
    void rejectsAlphabeticAndOtherNonNumericCharacters() {
        assertFalse(validator.isValid("411111111111111A"));
        assertFalse(validator.isValid("4111 1111 1111 1111"));
    }

    @Test
    void safelyRejectsNullAndEmptyValues() {
        assertFalse(validator.isValid(null));
        assertFalse(validator.isValid(""));
    }
}
