package com.greendash.backend.dto;

import lombok.Data;

@Data
public class OrderRequest {
    private Long addressId; // Where to ship?
    private String paymentMethod; // "RAZORPAY"
    // We don't need "amount" here. Backend calculates it from Cart to prevent hacking.
}