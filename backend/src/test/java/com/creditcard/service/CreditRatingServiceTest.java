package com.creditcard.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;

import com.creditcard.repository.CreditScoreRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class CreditRatingServiceTest {
    private CreditRatingService creditRatingService;

    @BeforeEach
    void setUp() {
        creditRatingService = new CreditRatingService(mock(CreditScoreRepository.class));
    }

    @Test
    void existingCardCountTakesPrecedenceOverSalary() {
        assertEquals(300, creditRatingService.calculateScore(new BigDecimal("250000"), 2));
    }

    @Test
    void salaryAboveTwoHundredThousandGetsFiveHundred() {
        assertEquals(500, creditRatingService.calculateScore(new BigDecimal("200000.01"), 1));
    }

    @Test
    void salaryThresholdsAreInclusiveAtFiftyAndTwoHundredThousand() {
        assertEquals(150, creditRatingService.calculateScore(new BigDecimal("50000"), 0));
        assertEquals(150, creditRatingService.calculateScore(new BigDecimal("200000"), 0));
    }

    @Test
    void salaryBelowFiftyThousandGetsFifty() {
        assertEquals(50, creditRatingService.calculateScore(new BigDecimal("49999.99"), 0));
    }
}
