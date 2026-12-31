package com.creditcard.service;

import com.creditcard.dto.request.ProfileRequest;
import com.creditcard.dto.response.ProfileResponse;
import com.creditcard.entity.Customer;
import com.creditcard.entity.User;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.ApplicationRepository;
import com.creditcard.repository.CustomerRepository;
import com.creditcard.repository.UserRepository;
import com.creditcard.util.CardNumberMasker;
import com.creditcard.util.SensitiveDataHasher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerService {
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final ApplicationRepository applicationRepository;
    private final SensitiveDataHasher sensitiveDataHasher;

    public CustomerService(
            CustomerRepository customerRepository,
            UserRepository userRepository,
            ApplicationRepository applicationRepository,
            SensitiveDataHasher sensitiveDataHasher) {
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.sensitiveDataHasher = sensitiveDataHasher;
    }

    @Transactional
    public ProfileResponse createProfile(Long userId, ProfileRequest request) {
        if (customerRepository.existsByUserId(userId)) {
            throw new ApiException(HttpStatus.CONFLICT, "CUSTOMER_PROFILE_ALREADY_EXISTS",
                    "A customer profile already exists.");
        }
        User user = getUser(userId);
        Customer customer = new Customer();
        customer.setUser(user);
        ensureDocumentAvailable(customer, request.getDocNumber());
        applyProfile(customer, request);
        return toResponse(customerRepository.save(customer));
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        return customerRepository.findByUserId(userId)
                .map(CustomerService::toResponse)
                .orElseThrow(() -> profileNotFound());
    }

    @Transactional
    public ProfileResponse updateProfile(Long userId, ProfileRequest request) {
        Customer customer = customerRepository.findByUserId(userId).orElseThrow(this::profileNotFound);
        String newDocumentHash = sensitiveDataHasher.hash(request.getDocNumber());
        if (!newDocumentHash.equals(customer.getDocumentNumberHash())
                && applicationRepository.existsByCustomerId(customer.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "IDENTITY_DOCUMENT_LOCKED",
                    "Identity document cannot be changed after an application has been submitted.");
        }
        ensureDocumentAvailable(customer, request.getDocNumber());
        applyProfile(customer, request);
        return toResponse(customerRepository.save(customer));
    }

    @Transactional(readOnly = true)
    public Customer getCustomer(Long userId) {
        return customerRepository.findByUserId(userId).orElseThrow(this::profileNotFound);
    }

    private void applyProfile(Customer customer, ProfileRequest request) {
        customer.setPhone(request.getPhone().trim());
        customer.setEmployerName(request.getEmployerName().trim());
        customer.setEmploymentType(request.getEmploymentType());
        customer.setAnnualSalary(request.getAnnualSalary());
        customer.setSalaryCurrency(request.getSalaryCurrency());
        customer.setExistingCardCount(request.getExistingCardCount());
        customer.setDocumentType(request.getDocType());
        customer.setDocumentNumberHash(sensitiveDataHasher.hash(request.getDocNumber()));
        customer.setDocumentNumberMasked(CardNumberMasker.maskDocument(request.getDocNumber()));
    }

    private void ensureDocumentAvailable(Customer customer, String documentNumber) {
        String hash = sensitiveDataHasher.hash(documentNumber);
        if (customerRepository.existsByDocumentNumberHash(hash)
                && !hash.equals(customer.getDocumentNumberHash())) {
            throw new ApiException(HttpStatus.CONFLICT, "DOCUMENT_ALREADY_EXISTS",
                    "This identity document is already associated with another profile.");
        }
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User account was not found."));
    }

    private ApiException profileNotFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "CUSTOMER_PROFILE_NOT_FOUND",
                "Customer profile was not found.");
    }

    private static ProfileResponse toResponse(Customer customer) {
        ProfileResponse response = new ProfileResponse();
        User user = customer.getUser();
        response.setCustomerId(customer.getId());
        response.setUserId(user.getId());
        response.setFullName(user.getFullName());
        response.setEmail(user.getEmail());
        response.setPhone(customer.getPhone());
        response.setEmployerName(customer.getEmployerName());
        response.setEmploymentType(customer.getEmploymentType());
        response.setAnnualSalary(customer.getAnnualSalary());
        response.setSalaryCurrency(customer.getSalaryCurrency());
        response.setExistingCardCount(customer.getExistingCardCount());
        response.setDocType(customer.getDocumentType());
        response.setDocNumberMasked(customer.getDocumentNumberMasked());
        response.setProfileCompleted(customer.getPhone() != null);
        response.setCreatedAt(customer.getCreatedAt());
        return response;
    }
}
