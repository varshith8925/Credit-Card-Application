package com.creditcard.service;

import com.creditcard.enums.DocumentType;
import org.springframework.stereotype.Component;

@Component
public class MockDocumentVerificationClient implements DocumentVerificationClient {
    private static final String REJECTED_TEST_PAN = "ABCDE0000F";

    @Override
    public VerificationResult verify(DocumentType documentType, String documentNumber) {
        if (documentType != DocumentType.PAN || !documentNumber.matches("^[A-Z]{5}[0-9]{4}[A-Z]$")) {
            return new VerificationResult(false, "The identity document could not be verified.");
        }
        if (REJECTED_TEST_PAN.equals(documentNumber)) {
            return new VerificationResult(false, "The identity document could not be verified.");
        }
        return new VerificationResult(true, "Mock document verification succeeded.");
    }
}
