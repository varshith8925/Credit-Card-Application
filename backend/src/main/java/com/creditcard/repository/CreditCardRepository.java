package com.creditcard.repository;

import com.creditcard.entity.CreditCard;
import com.creditcard.enums.CardType;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

public interface CreditCardRepository extends JpaRepository<CreditCard, Long> {
    Page<CreditCard> findByApplicationCustomerId(Long customerId, Pageable pageable);

    List<CreditCard> findAllByApplicationCustomerIdOrderByCreatedAtDesc(Long customerId);

    Optional<CreditCard> findByIdAndApplicationCustomerId(Long id, Long customerId);

    Optional<CreditCard> findByCardNumber(String cardNumber);

    boolean existsByCardNumber(String cardNumber);

    long countByPinChangedFalse();

    long countByPinChangedTrue();

    Page<CreditCard> findByCardType(CardType cardType, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from CreditCard c where c.id = :id and c.application.customer.id = :customerId")
    Optional<CreditCard> findOwnedByIdForUpdate(@Param("id") Long id, @Param("customerId") Long customerId);
}
