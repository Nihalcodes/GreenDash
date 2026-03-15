package com.greendash.backend.dto;

import lombok.Data;

@Data
public class PaymentCallback {
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    private Long localOrderId; // The ID of the order we created in DB
}