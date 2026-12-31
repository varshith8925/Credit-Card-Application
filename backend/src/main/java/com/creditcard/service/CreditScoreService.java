package com.creditcard.service;

import com.creditcard.dto.response.ScoreResponse;
import com.creditcard.entity.CreditCardApplication;
import com.creditcard.entity.CreditScore;
import com.creditcard.entity.Customer;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.CreditScoreRepository;
import com.creditcard.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CreditScoreService {
    private final CustomerRepository customerRepository;
    private final CreditScoreRepository creditScoreRepository;
    private final ApplicationService applicationService;

    public CreditScoreService(
            CustomerRepository customerRepository,
            CreditScoreRepository creditScoreRepository,
            ApplicationService applicationService) {
        this.customerRepository = customerRepository;
        this.creditScoreRepository = creditScoreRepository;
        this.applicationService = applicationService;
    }

    @Transactional(readOnly = true)
    public ScoreResponse getOwnScore(Long userId) {
        Customer customer = customerRepository.findByUserId(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CUSTOMER_PROFILE_NOT_FOUND",
                        "Customer profile was not found."));
        CreditScore score = creditScoreRepository.findByCustomerId(customer.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "CREDIT_SCORE_NOT_FOUND",
                        "Credit score was not found."));
        ScoreResponse response = new ScoreResponse();
        response.setCustomerId(customer.getId());
        response.setScore(score.getScore());
        response.setCalculatedAt(score.getCalculatedAt());
        response.setSource(score.getSource());
        return response;
    }

    @Transactional(readOnly = true)
    public ScoreResponse getApplicationScore(Long userId, Long applicationId) {
        CreditCardApplication application = applicationService.getOwnedApplication(userId, applicationId);
        ScoreResponse response = new ScoreResponse();
        response.setApplicationId(application.getId());
        response.setScore(application.getScoreAtDecision());
        return response;
    }
}
