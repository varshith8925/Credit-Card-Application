package com.creditcard.dto.response;

import com.creditcard.enums.ApplicationStatus;
import java.time.Instant;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CustomerDashboardResponse {
    private CustomerSummary customer;
    private LatestApplication latestApplication;
    private List<CardResponse> cards;
    private List<RecentActivity> recentActivity;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class CustomerSummary {
        private String fullName;
        private String email;
        private boolean profileCompleted;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class LatestApplication {
        private Long applicationId;
        private ApplicationStatus status;
        private Integer creditScore;
        private Instant createdAt;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    public static class RecentActivity {
        private String action;
        private Instant timestamp;
    }
}
