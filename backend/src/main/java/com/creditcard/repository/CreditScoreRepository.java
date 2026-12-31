package com.creditcard.repository;

import com.creditcard.entity.CreditScore;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CreditScoreRepository extends JpaRepository<CreditScore, Long> {
    Optional<CreditScore> findByCustomerId(Long customerId);
}
