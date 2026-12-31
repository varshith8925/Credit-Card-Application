package com.creditcard.dto.response;

import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ScoreResponse {
    private Long customerId;
    private Long applicationId;
    private Integer score;
    private Instant calculatedAt;
    private String source;
    private String docNumberMasked;
}
