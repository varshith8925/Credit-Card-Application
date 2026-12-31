package com.creditcard.entity;

import com.creditcard.enums.DocumentType;
import com.creditcard.enums.EmploymentType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 30)
    private String phone;

    @Column(name = "employer_name", length = 120)
    private String employerName;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_type", length = 30)
    private EmploymentType employmentType;

    @Column(name = "annual_salary", precision = 14, scale = 2)
    private BigDecimal annualSalary;

    @Column(name = "salary_currency", nullable = false, length = 3)
    private String salaryCurrency = "USD";

    @Column(name = "existing_card_count")
    private Integer existingCardCount;

    @Enumerated(EnumType.STRING)
    @Column(name = "doc_type", length = 20)
    private DocumentType documentType;

    @Column(name = "doc_number_hash", unique = true, length = 64)
    private String documentNumberHash;

    @Column(name = "doc_number_masked", length = 20)
    private String documentNumberMasked;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @jakarta.persistence.PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @jakarta.persistence.PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
