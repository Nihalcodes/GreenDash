package com.greendash.backend.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class OrderDTO {
    private Long orderId;
    private String email;
    private List<OrderItemDTO> orderItems; // <--- CHANGED THIS LINE
    private LocalDate orderDate;
    private Double totalAmount;
    private String orderStatus;
    private String razorpayOrderId;
    private String paymentMethod;
}