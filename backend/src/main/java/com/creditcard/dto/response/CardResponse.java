package com.creditcard.dto.response;

import com.creditcard.enums.CardType;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CardResponse {
    private Long cardId;
    private String cardNumberMasked;
    private CardType cardType;
    private BigDecimal creditLimit;
    private String currency;
    @JsonProperty("isPinChanged")
    private boolean pinChanged;
    private Instant issuedAt;
}
