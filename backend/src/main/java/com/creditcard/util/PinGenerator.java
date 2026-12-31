package com.creditcard.util;

import java.security.SecureRandom;
import org.springframework.stereotype.Component;

@Component
public class PinGenerator {
    private final SecureRandom secureRandom = new SecureRandom();

    public String generate() {
        return String.format("%04d", secureRandom.nextInt(10_000));
    }
}
