package com.greendash.backend.service;

import com.greendash.backend.dto.OrderDTO;
import java.util.List;

public interface OrderService {
    OrderDTO createOrder(String username, String paymentMethod);
    List<OrderDTO> getMyOrders(String username);
    List<OrderDTO> getAllOrders();
    List<OrderDTO> getOrdersForSeller(String sellerUsername);
    OrderDTO updateOrderStatus(Long orderId, String status);

    // --- ADD THIS NEW METHOD ---
    void verifyPayment(Long orderId, String razorpayPaymentId, String razorpaySignature);
}