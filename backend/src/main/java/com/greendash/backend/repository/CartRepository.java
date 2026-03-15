package com.greendash.backend.repository;

import com.greendash.backend.model.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {

    // Correct JPQL Query to find cart by username
    @Query("SELECT c FROM Cart c WHERE c.user.username = ?1")
    Cart findCartByUsername(String username);
}