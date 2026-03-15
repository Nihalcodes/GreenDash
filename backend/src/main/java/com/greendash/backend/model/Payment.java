package com.greendash.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long paymentId;

    private String paymentMethod; // RAZORPAY, COD

    // Razorpay Details
    private String razorpayPaymentId;
    private String razorpayOrderId;
    private String razorpaySignature;

    private String status; // SUCCESS, FAILED, PENDING
    private LocalDate paymentDate;

    // --- CRITICAL FIX: The mappedBy must match the field name in Order.java ---
    @OneToOne(mappedBy = "payment")
    private Order order;
}