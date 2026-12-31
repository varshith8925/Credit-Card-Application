package com.creditcard.dto.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AdminCardResponse extends CardResponse {
    private Long customerId;
    private Long applicationId;
}
