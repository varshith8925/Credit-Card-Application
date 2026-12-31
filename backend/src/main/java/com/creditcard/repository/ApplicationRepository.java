package com.creditcard.repository;

import com.creditcard.entity.CreditCardApplication;
import java.util.List;
import java.util.Optional;
import java.time.Instant;
import com.creditcard.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<CreditCardApplication, Long> {
    boolean existsByCustomerId(Long customerId);

    long countByStatus(ApplicationStatus status);

    Page<CreditCardApplication> findByCustomerId(Long customerId, Pageable pageable);

    List<CreditCardApplication> findAllByCustomerIdOrderByCreatedAtDesc(Long customerId);

    Optional<CreditCardApplication> findFirstByCustomerIdOrderByCreatedAtDesc(Long customerId);

    Optional<CreditCardApplication> findByIdAndCustomerId(Long id, Long customerId);

    @Query(value = "select a from CreditCardApplication a join a.customer c join c.user u "
            + "where (:status is null or a.status = :status) "
            + "and (:customerId is null or c.id = :customerId) "
            + "and (:fromTime is null or a.createdAt >= :fromTime) "
            + "and (:toTime is null or a.createdAt < :toTime) "
            + "and (:search is null or lower(u.fullName) like lower(concat('%', :search, '%')) "
            + "or lower(u.email) like lower(concat('%', :search, '%')) "
            + "or (:applicationId is not null and a.id = :applicationId))",
            countQuery = "select count(a) from CreditCardApplication a join a.customer c join c.user u "
                    + "where (:status is null or a.status = :status) "
                    + "and (:customerId is null or c.id = :customerId) "
                    + "and (:fromTime is null or a.createdAt >= :fromTime) "
                    + "and (:toTime is null or a.createdAt < :toTime) "
                    + "and (:search is null or lower(u.fullName) like lower(concat('%', :search, '%')) "
                    + "or lower(u.email) like lower(concat('%', :search, '%')) "
                    + "or (:applicationId is not null and a.id = :applicationId))")
    Page<CreditCardApplication> searchApplications(
            @Param("status") ApplicationStatus status,
            @Param("customerId") Long customerId,
            @Param("fromTime") Instant fromTime,
            @Param("toTime") Instant toTime,
            @Param("search") String search,
            @Param("applicationId") Long applicationId,
            Pageable pageable);
}
