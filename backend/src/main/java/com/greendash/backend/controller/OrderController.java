package com.greendash.backend.controller;

import com.greendash.backend.dto.OrderDTO;
import com.greendash.backend.dto.PaymentSuccessRequest;
import com.greendash.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/order")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderDTO>> getMyOrders(Principal principal) {
        List<OrderDTO> orders = orderService.getMyOrders(principal.getName());
        return new ResponseEntity<>(orders, HttpStatus.OK);
    }

    @PostMapping("/create/{paymentMethod}")
    public ResponseEntity<OrderDTO> createOrder(@PathVariable String paymentMethod, Principal principal) {
        String username = principal.getName();
        OrderDTO order = orderService.createOrder(username, paymentMethod);
        return new ResponseEntity<>(order, HttpStatus.CREATED);
    }

    // --- UPDATED PAYMENT SUCCESS ENDPOINT ---
    @PostMapping("/payment/success")
    public ResponseEntity<String> paymentSuccess(@RequestBody PaymentSuccessRequest request) {
        try {
            // Call service to fetch detailed payment info and update DB
            orderService.verifyPayment(
                    request.getOrderId(),
                    request.getPaymentId(),
                    request.getSignature()
            );
            return new ResponseEntity<>("Payment Verified & Updated", HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }
    // ----------------------------------------

    @GetMapping("/seller/orders")
    public ResponseEntity<List<OrderDTO>> getSellerOrders(Principal principal) {
        List<OrderDTO> orders = orderService.getOrdersForSeller(principal.getName());
        return new ResponseEntity<>(orders, HttpStatus.OK);
    }

    @GetMapping("/admin/all")
    public ResponseEntity<List<OrderDTO>> getAllOrders() {
        return new ResponseEntity<>(orderService.getAllOrders(), HttpStatus.OK);
    }

    @PutMapping("/admin/status/{orderId}")
    public ResponseEntity<OrderDTO> updateStatus(@PathVariable Long orderId, @RequestParam String status) {
        OrderDTO updatedOrder = orderService.updateOrderStatus(orderId, status);
        return new ResponseEntity<>(updatedOrder, HttpStatus.OK);
    }
}