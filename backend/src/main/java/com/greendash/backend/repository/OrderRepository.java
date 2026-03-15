package com.greendash.backend.repository;

import com.greendash.backend.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    // Find all orders for a specific email, sorted by newest first
    List<Order> findAllByEmailOrderByOrderDateDesc(String email);

    // --- NEW METHOD ---
    List<Order> findAllByOrderByOrderDateDesc();
}