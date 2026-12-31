package com.creditcard.util;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashSet;
import java.util.Set;
import org.junit.jupiter.api.Test;

class CardNumberGeneratorTest {
    @Test
    void generatesUniqueSixteenDigitLuhnValidNumbersInTheSimulatedRange() {
        CardNumberGenerator generator = new CardNumberGenerator();
        CardNumberValidator validator = new CardNumberValidator();
        Set<String> generatedNumbers = new HashSet<>();

        for (int index = 0; index < 1_000; index++) {
            String cardNumber = generator.generate();
            assertEquals(16, cardNumber.length());
            assertTrue(cardNumber.matches("[0-9]{16}"));
            assertTrue(cardNumber.startsWith("999999"));
            assertTrue(validator.isValid(cardNumber));
            assertTrue(generatedNumbers.add(cardNumber), "Generated a duplicate simulated card number.");
        }
    }
}
