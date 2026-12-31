package com.creditcard.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonProperty;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PinStatusResponse {
    private Long cardId;
    @JsonProperty("isPinChanged")
    private boolean pinChanged;
    private String status;
}
