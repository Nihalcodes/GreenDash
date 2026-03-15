package com.greendash.backend.repository;

import com.greendash.backend.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    @Query("SELECT ci FROM CartItem ci WHERE ci.cart.cartId = ?1 AND ci.plant.plantId = ?2")
    CartItem findCartItemByPlantIdAndCartId(Long cartId, Long plantId);

    @Modifying
    @Query("DELETE FROM CartItem ci WHERE ci.cart.cartId = ?1 AND ci.plant.plantId = ?2")
    void deleteCartItemByPlantIdAndCartId(Long cartId, Long plantId);
}