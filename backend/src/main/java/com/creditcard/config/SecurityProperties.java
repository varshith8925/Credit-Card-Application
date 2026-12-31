package com.creditcard.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "application.security")
public class SecurityProperties {
    private String jwtSecretBase64;
    private long accessTokenMinutes = 15;
    private long refreshTokenDays = 7;
    private int pinFailedAttemptLimit = 5;
    private long pinLockoutMinutes = 15;

    public String getJwtSecretBase64() {
        return jwtSecretBase64;
    }

    public void setJwtSecretBase64(String jwtSecretBase64) {
        this.jwtSecretBase64 = jwtSecretBase64;
    }

    public long getAccessTokenMinutes() {
        return accessTokenMinutes;
    }

    public void setAccessTokenMinutes(long accessTokenMinutes) {
        this.accessTokenMinutes = accessTokenMinutes;
    }

    public long getRefreshTokenDays() {
        return refreshTokenDays;
    }

    public void setRefreshTokenDays(long refreshTokenDays) {
        this.refreshTokenDays = refreshTokenDays;
    }

    public int getPinFailedAttemptLimit() {
        return pinFailedAttemptLimit;
    }

    public void setPinFailedAttemptLimit(int pinFailedAttemptLimit) {
        this.pinFailedAttemptLimit = pinFailedAttemptLimit;
    }

    public long getPinLockoutMinutes() {
        return pinLockoutMinutes;
    }

    public void setPinLockoutMinutes(long pinLockoutMinutes) {
        this.pinLockoutMinutes = pinLockoutMinutes;
    }
}
