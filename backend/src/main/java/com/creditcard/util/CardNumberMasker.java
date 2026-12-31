package com.creditcard.util;

public final class CardNumberMasker {
    private CardNumberMasker() {
    }

    public static String mask(String cardNumber) {
        return cardNumber.substring(0, 4) + " **** **** " + cardNumber.substring(12);
    }

    public static String maskDocument(String documentNumber) {
        return documentNumber.substring(0, 5) + "****" + documentNumber.substring(9);
    }
}
