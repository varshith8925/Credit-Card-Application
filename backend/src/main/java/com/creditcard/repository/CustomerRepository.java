package com.creditcard.repository;

import com.creditcard.entity.Customer;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    boolean existsByDocumentNumberHash(String documentNumberHash);

    @Query(value = "select c from Customer c join c.user u "
            + "where lower(u.fullName) like lower(concat('%', :search, '%')) "
            + "or lower(u.email) like lower(concat('%', :search, '%')) "
            + "or c.phone like concat('%', :search, '%')",
            countQuery = "select count(c) from Customer c join c.user u "
                    + "where lower(u.fullName) like lower(concat('%', :search, '%')) "
                    + "or lower(u.email) like lower(concat('%', :search, '%')) "
                    + "or c.phone like concat('%', :search, '%')")
    Page<Customer> searchCustomers(@Param("search") String search, Pageable pageable);
}
