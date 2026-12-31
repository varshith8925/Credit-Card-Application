package com.creditcard.service;

import com.creditcard.dto.response.AdminDashboardResponse;
import com.creditcard.dto.response.CardResponse;
import com.creditcard.dto.response.CustomerDashboardResponse;
import com.creditcard.entity.AuditLog;
import com.creditcard.entity.CreditCardApplication;
import com.creditcard.entity.Customer;
import com.creditcard.entity.User;
import com.creditcard.enums.ApplicationStatus;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.ApplicationRepository;
import com.creditcard.repository.AuditLogRepository;
import com.creditcard.repository.CreditCardRepository;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.repository.UserRepository;
import com.creditcard.util.CardNumberMasker;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardService {
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final ApplicationRepository applicationRepository;
    private final CreditCardRepository creditCardRepository;
    private final AuditLogRepository auditLogRepository;

    public DashboardService(
            UserRepository userRepository,
            CustomerRepository customerRepository,
            ApplicationRepository applicationRepository,
            CreditCardRepository creditCardRepository,
            AuditLogRepository auditLogRepository) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.applicationRepository = applicationRepository;
        this.creditCardRepository = creditCardRepository;
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(readOnly = true)
    public CustomerDashboardResponse getCustomerDashboard(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND",
                        "User account was not found."));
        CustomerDashboardResponse response = new CustomerDashboardResponse();
        CustomerDashboardResponse.CustomerSummary summary = new CustomerDashboardResponse.CustomerSummary();
        summary.setFullName(user.getFullName());
        summary.setEmail(user.getEmail());
        Customer customer = customerRepository.findByUserId(userId).orElse(null);
        summary.setProfileCompleted(customer != null && customer.getPhone() != null);
        response.setCustomer(summary);
        response.setCards(new ArrayList<>());

        if (customer != null) {
            applicationRepository.findFirstByCustomerIdOrderByCreatedAtDesc(customer.getId())
                    .ifPresent(application -> response.setLatestApplication(toLatestApplication(application)));
            response.setCards(creditCardRepository.findAllByApplicationCustomerIdOrderByCreatedAtDesc(customer.getId())
                    .stream().map(DashboardService::toCardResponse).toList());
        }

        List<CustomerDashboardResponse.RecentActivity> activity = auditLogRepository
                .findByActorId(userId, PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "timestamp")))
                .map(DashboardService::toRecentActivity)
                .toList();
        response.setRecentActivity(activity);
        return response;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        return new AdminDashboardResponse(
                customerRepository.count(),
                applicationRepository.count(),
                applicationRepository.countByStatus(ApplicationStatus.APPROVED),
                applicationRepository.countByStatus(ApplicationStatus.MORE_DOCS_REQUIRED),
                creditCardRepository.count(),
                creditCardRepository.countByPinChangedFalse(),
                creditCardRepository.countByPinChangedTrue());
    }

    private static CustomerDashboardResponse.LatestApplication toLatestApplication(
            CreditCardApplication application) {
        CustomerDashboardResponse.LatestApplication result = new CustomerDashboardResponse.LatestApplication();
        result.setApplicationId(application.getId());
        result.setStatus(application.getStatus());
        result.setCreditScore(application.getScoreAtDecision());
        result.setCreatedAt(application.getCreatedAt());
        return result;
    }

    private static CardResponse toCardResponse(com.creditcard.entity.CreditCard card) {
        CardResponse response = new CardResponse();
        response.setCardId(card.getId());
        response.setCardNumberMasked(CardNumberMasker.mask(card.getCardNumber()));
        response.setCardType(card.getCardType());
        response.setCreditLimit(card.getCreditLimit());
        response.setCurrency(card.getCurrency());
        response.setPinChanged(card.isPinChanged());
        response.setIssuedAt(card.getCreatedAt());
        return response;
    }

    private static CustomerDashboardResponse.RecentActivity toRecentActivity(AuditLog event) {
        CustomerDashboardResponse.RecentActivity response = new CustomerDashboardResponse.RecentActivity();
        response.setAction(event.getAction().name());
        response.setTimestamp(event.getTimestamp());
        return response;
    }
}
