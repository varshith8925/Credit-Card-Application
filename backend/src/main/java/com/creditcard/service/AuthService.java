package com.creditcard.service;

import com.creditcard.config.SecurityProperties;
import com.creditcard.dto.request.LoginRequest;
import com.creditcard.dto.request.RegisterRequest;
import com.creditcard.dto.response.AuthResponse;
import com.creditcard.dto.response.TokenResponse;
import com.creditcard.dto.response.UserResponse;
import com.creditcard.entity.RefreshToken;
import com.creditcard.entity.User;
import com.creditcard.enums.AuditAction;
import com.creditcard.enums.Role;
import com.creditcard.exception.ApiException;
import com.creditcard.repository.RefreshTokenRepository;
import com.creditcard.repository.UserRepository;
import com.creditcard.security.CustomUserDetails;
import com.creditcard.security.JwtService;
import com.creditcard.util.SensitiveDataHasher;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SecurityProperties securityProperties;
    private final AuditLogService auditLogService;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            AuthenticationManager authenticationManager,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            SecurityProperties securityProperties,
            AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.authenticationManager = authenticationManager;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.securityProperties = securityProperties;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_ALREADY_EXISTS", "An account with this email already exists.");
        }
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED", "Password confirmation does not match.");
        }
        if (!request.getPassword().matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,72}$")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED",
                    "Password must include upper-case, lower-case, numeric, and special characters.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.CUSTOMER);
        user = userRepository.save(user);
        auditLogService.record(user, "USER", user.getId().toString(), AuditAction.USER_REGISTERED,
                "Customer account registered.");
        return toUserResponse(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(
                    request.getEmail().trim().toLowerCase(), request.getPassword()));
        } catch (AuthenticationException exception) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Email or password is incorrect.");
        }

        User user = userRepository.findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS",
                        "Email or password is incorrect."));
        String refreshToken = issueRefreshToken(user);
        auditLogService.record(user, "USER", user.getId().toString(), AuditAction.USER_LOGIN, "User logged in.");
        return new AuthResponse(jwtService.createAccessToken(user), refreshToken, "Bearer",
                jwtService.getAccessTokenSeconds(), toUserResponse(user));
    }

    @Transactional
    public TokenResponse refresh(String plainToken) {
        RefreshToken oldToken = refreshTokenRepository.findByTokenHash(SensitiveDataHasher.hashToken(plainToken))
                .orElseThrow(this::invalidRefreshToken);
        if (oldToken.isRevoked() || !oldToken.getExpiresAt().isAfter(Instant.now())) {
            throw invalidRefreshToken();
        }
        oldToken.setRevoked(true);
        String rotatedToken = issueRefreshToken(oldToken.getUser());
        return new TokenResponse(jwtService.createAccessToken(oldToken.getUser()), rotatedToken, "Bearer",
                jwtService.getAccessTokenSeconds());
    }

    @Transactional
    public void logout(Long userId, String plainToken) {
        RefreshToken token = refreshTokenRepository.findByTokenHash(SensitiveDataHasher.hashToken(plainToken))
                .orElseThrow(this::invalidRefreshToken);
        if (!token.getUser().getId().equals(userId) || token.isRevoked()
                || !token.getExpiresAt().isAfter(Instant.now())) {
            throw invalidRefreshToken();
        }
        token.setRevoked(true);
        auditLogService.record(token.getUser(), "USER", userId.toString(), AuditAction.USER_LOGOUT,
                "User logged out.");
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        return userRepository.findById(userId)
                .map(AuthService::toUserResponse)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User account was not found."));
    }

    private String issueRefreshToken(User user) {
        byte[] randomToken = new byte[48];
        new java.security.SecureRandom().nextBytes(randomToken);
        String plainToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomToken)
                + UUID.randomUUID().toString().replace("-", "");
        RefreshToken token = new RefreshToken();
        token.setUser(user);
        token.setTokenHash(SensitiveDataHasher.hashToken(plainToken));
        token.setExpiresAt(Instant.now().plus(securityProperties.getRefreshTokenDays(), ChronoUnit.DAYS));
        refreshTokenRepository.save(token);
        return plainToken;
    }

    private ApiException invalidRefreshToken() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "TOKEN_INVALID", "Refresh token is invalid or expired.");
    }

    private static UserResponse toUserResponse(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.getCreatedAt());
    }
}
