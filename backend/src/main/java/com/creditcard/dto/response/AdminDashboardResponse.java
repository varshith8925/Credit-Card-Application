package com.creditcard.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {
    private long totalCustomers;
    private long totalApplications;
    private long approvedApplications;
    private long moreDocumentsRequired;
    private long totalCardsIssued;
    private long cardsAwaitingPinSetup;
    private long cardsWithPinConfigured;
}
