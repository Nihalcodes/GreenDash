package com.greendash.backend.controller;

import com.greendash.backend.model.Order;
import com.greendash.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/analytics")
public class AnalyticsController {

    @Autowired
    private OrderRepository orderRepository;

    @GetMapping("/daily")
    public ResponseEntity<Map<String, Object>> getDailyAnalytics() {
        List<Order> allOrders = orderRepository.findAll();

        double totalRevenue = allOrders.stream().mapToDouble(Order::getTotalAmount).sum();
        long totalOrders = allOrders.size();

        // Count orders placed today
        long ordersToday = allOrders.stream()
                .filter(o -> o.getOrderDate().equals(LocalDate.now()))
                .count();

        Map<String, Object> data = new HashMap<>();
        data.put("totalRevenue", totalRevenue);
        data.put("totalOrders", totalOrders);
        data.put("ordersToday", ordersToday);

        return ResponseEntity.ok(data);
    }
}