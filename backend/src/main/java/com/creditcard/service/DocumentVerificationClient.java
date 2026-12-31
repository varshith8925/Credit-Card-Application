package com.creditcard.service;

import com.creditcard.enums.DocumentType;

public interface DocumentVerificationClient {
    VerificationResult verify(DocumentType documentType, String documentNumber);

    class VerificationResult {
        private final boolean verified;
        private final String message;

        public VerificationResult(boolean verified, String message) {
            this.verified = verified;
            this.message = message;
        }

        public boolean isVerified() {
            return verified;
        }

        public String getMessage() {
            return message;
        }
    }
}
