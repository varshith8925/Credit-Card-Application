package com.creditcard.dto.response;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonProperty;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PinChangeResponse {
    private String status;
    private String message;
    private Long cardId;
    private String cardNumberMasked;
    @JsonProperty("isPinChanged")
    private boolean pinChanged;
    private Instant updatedAt;
}
