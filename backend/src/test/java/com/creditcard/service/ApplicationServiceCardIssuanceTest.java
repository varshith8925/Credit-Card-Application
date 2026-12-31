package com.creditcard.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.creditcard.dto.request.ApplicationRequest;
import com.creditcard.dto.response.ApplicationResponse;
import com.creditcard.entity.CreditCard;
import com.creditcard.entity.CreditCardApplication;
import com.creditcard.entity.CreditScore;
import com.creditcard.entity.Customer;
import com.creditcard.entity.User;
import com.creditcard.enums.ApplicationStatus;
import com.creditcard.enums.DocumentType;
import com.creditcard.enums.EmploymentType;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.ApplicationRepository;
import com.creditcard.repository.CreditCardRepository;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.util.CardNumberGenerator;
import com.creditcard.util.CardNumberValidator;
import com.creditcard.util.PinGenerator;
import com.creditcard.util.SensitiveDataHasher;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.SimpleTransactionStatus;

class ApplicationServiceCardIssuanceTest {
    private final CustomerRepository customerRepository = mock(CustomerRepository.class);
    private final ApplicationRepository applicationRepository = mock(ApplicationRepository.class);
    private final CreditCardRepository creditCardRepository = mock(CreditCardRepository.class);
    private final DocumentVerificationClient documentVerificationClient = mock(DocumentVerificationClient.class);
    private final CreditRatingService creditRatingService = mock(CreditRatingService.class);
    private final CardNumberGenerator cardNumberGenerator = mock(CardNumberGenerator.class);
    private final PinGenerator pinGenerator = mock(PinGenerator.class);
    private final PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
    private final AuditLogService auditLogService = mock(AuditLogService.class);
    private final SensitiveDataHasher sensitiveDataHasher = mock(SensitiveDataHasher.class);
    private final PlatformTransactionManager transactionManager = mock(PlatformTransactionManager.class);

    private ApplicationService applicationService;
    private Customer customer;
    private CreditScore score;

    @BeforeEach
    void setUp() {
        applicationService = new ApplicationService(
                customerRepository,
                applicationRepository,
                creditCardRepository,
                documentVerificationClient,
                creditRatingService,
                cardNumberGenerator,
                new CardNumberValidator(),
                pinGenerator,
                passwordEncoder,
                auditLogService,
                sensitiveDataHasher,
                transactionManager);
        when(transactionManager.getTransaction(any(TransactionDefinition.class)))
                .thenAnswer(invocation -> new SimpleTransactionStatus());

        User user = new User();
        user.setId(1L);
        user.setFullName("Test Customer");
        user.setEmail("test@example.com");
        customer = new Customer();
        customer.setId(10L);
        customer.setUser(user);
        customer.setDocumentNumberHash("hashed-document");
        when(customerRepository.findByUserId(1L)).thenReturn(Optional.of(customer));
        when(sensitiveDataHasher.hash("ABCDE1234F")).thenReturn("hashed-document");
        when(documentVerificationClient.verify(DocumentType.PAN, "ABCDE1234F"))
                .thenReturn(new DocumentVerificationClient.VerificationResult(true, "Verified."));
        score = createScore(500);
        when(creditRatingService.getOrCalculate(customer)).thenReturn(score);
        when(customerRepository.save(customer)).thenReturn(customer);
        when(pinGenerator.generate()).thenReturn("1234");
        when(passwordEncoder.encode("1234")).thenReturn("hashed-pin");

        AtomicInteger applicationId = new AtomicInteger(100);
        when(applicationRepository.save(any(CreditCardApplication.class))).thenAnswer(invocation -> {
            CreditCardApplication application = invocation.getArgument(0);
            application.setId((long) applicationId.getAndIncrement());
            application.setCreatedAt(Instant.now());
            application.setUpdatedAt(Instant.now());
            return application;
        });
    }

    @Test
    void retriesAfterConcurrentDuplicateAndPersistsTheNextValidNumber() {
        when(cardNumberGenerator.generate())
                .thenReturn("9999990000000006", "9999990000000014");
        when(creditCardRepository.existsByCardNumber("9999990000000006"))
                .thenReturn(false, true);
        when(creditCardRepository.existsByCardNumber("9999990000000014"))
                .thenReturn(false);

        AtomicInteger saveAttempt = new AtomicInteger();
        when(creditCardRepository.saveAndFlush(any(CreditCard.class))).thenAnswer(invocation -> {
            if (saveAttempt.getAndIncrement() == 0) {
                throw new DataIntegrityViolationException("Simulated concurrent unique-key collision.");
            }
            CreditCard card = invocation.getArgument(0);
            card.setId(501L);
            return card;
        });

        ApplicationResponse response = applicationService.submit(1L, validRequest());

        assertEquals(ApplicationStatus.APPROVED, response.getStatus());
        assertNotNull(response.getCard());
        assertEquals("9999990000000014", response.getCard().getCardNumber());
        assertEquals(2, saveAttempt.get());
    }

    @Test
    void doesNotGenerateOrPersistACardWhenMoreDocumentsAreRequired() {
        when(creditRatingService.getOrCalculate(customer)).thenReturn(createScore(50));
        when(applicationRepository.existsByCustomerId(customer.getId())).thenReturn(false);

        ApplicationResponse response = applicationService.submit(1L, validRequest());

        assertEquals(ApplicationStatus.MORE_DOCS_REQUIRED, response.getStatus());
        org.junit.jupiter.api.Assertions.assertNull(response.getCard());
        verify(cardNumberGenerator, never()).generate();
        verify(creditCardRepository, never()).saveAndFlush(any(CreditCard.class));
    }

    @Test
    void stopsAfterTheConfiguredBoundWhenEveryNumberAlreadyExists() {
        when(cardNumberGenerator.generate()).thenReturn("9999990000000006");
        when(creditCardRepository.existsByCardNumber("9999990000000006")).thenReturn(true);

        ApiException exception = assertThrows(ApiException.class,
                () -> applicationService.submit(1L, validRequest()));

        assertEquals(HttpStatus.CONFLICT, exception.getStatus());
        verify(cardNumberGenerator, org.mockito.Mockito.times(5)).generate();
        verify(creditCardRepository, never()).saveAndFlush(any(CreditCard.class));
    }

    private static ApplicationRequest validRequest() {
        ApplicationRequest request = new ApplicationRequest();
        request.setEmployerName("Example Corp");
        request.setEmploymentType(EmploymentType.SALARIED);
        request.setAnnualSalary(new BigDecimal("240000"));
        request.setSalaryCurrency("USD");
        request.setExistingCardCount(1);
        request.setDocType(DocumentType.PAN);
        request.setDocNumber("ABCDE1234F");
        return request;
    }

    private static CreditScore createScore(int value) {
        CreditScore score = new CreditScore();
        score.setId(20L);
        score.setScore(value);
        score.setCalculatedAt(Instant.now());
        score.setSource("MOCK_RULE_ENGINE");
        return score;
    }
}
