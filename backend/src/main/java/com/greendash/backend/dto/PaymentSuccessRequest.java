package com.greendash.backend.dto;

import lombok.Data;

@Data
public class PaymentSuccessRequest {
    private Long orderId;
    private String paymentId;
    private String signature;
}