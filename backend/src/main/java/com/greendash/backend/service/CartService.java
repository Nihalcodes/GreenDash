package com.greendash.backend.service;

import com.greendash.backend.dto.CartDTO;

public interface CartService {
    CartDTO addProductToCart(Long plantId, Integer quantity);
    CartDTO getCart();
    String deleteProductFromCart(Long plantId);
}