package com.creditcard.service;

import com.creditcard.entity.CreditScore;
import com.creditcard.entity.Customer;
import com.creditcard.repository.CreditScoreRepository;
import java.math.BigDecimal;
import java.time.Instant;
import org.springframework.stereotype.Service;

@Service
public class CreditRatingService {
    private static final BigDecimal HIGH_SALARY_THRESHOLD = new BigDecimal("200000");
    private static final BigDecimal MID_SALARY_THRESHOLD = new BigDecimal("50000");

    private final CreditScoreRepository creditScoreRepository;

    public CreditRatingService(CreditScoreRepository creditScoreRepository) {
        this.creditScoreRepository = creditScoreRepository;
    }

    public CreditScore getOrCalculate(Customer customer) {
        return creditScoreRepository.findByCustomerId(customer.getId())
                .orElseGet(() -> creditScoreRepository.save(calculate(customer)));
    }

    public int calculateScore(BigDecimal annualSalary, int existingCardCount) {
        if (existingCardCount >= 2) {
            return 300;
        }
        if (annualSalary.compareTo(HIGH_SALARY_THRESHOLD) > 0) {
            return 500;
        }
        if (annualSalary.compareTo(MID_SALARY_THRESHOLD) >= 0) {
            return 150;
        }
        return 50;
    }

    private CreditScore calculate(Customer customer) {
        CreditScore score = new CreditScore();
        score.setCustomer(customer);
        score.setScore(calculateScore(customer.getAnnualSalary(), customer.getExistingCardCount()));
        score.setCalculatedAt(Instant.now());
        score.setSource("MOCK_RULE_ENGINE");
        return score;
    }
}
