package com.greendash.backend.controller;

import com.greendash.backend.dto.CartDTO;
import com.greendash.backend.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*", maxAge = 3600)
public class CartController {

    @Autowired
    private CartService cartService;

    @PostMapping("/add/{plantId}/{quantity}")
    public ResponseEntity<CartDTO> addProductToCart(@PathVariable Long plantId, @PathVariable Integer quantity) {
        CartDTO cartDTO = cartService.addProductToCart(plantId, quantity);
        return ResponseEntity.ok(cartDTO);
    }

    @GetMapping("/")
    public ResponseEntity<CartDTO> getCart() {
        CartDTO cartDTO = cartService.getCart();
        return ResponseEntity.ok(cartDTO);
    }

    @DeleteMapping("/remove/{plantId}")
    public ResponseEntity<String> deleteProductFromCart(@PathVariable Long plantId) {
        String status = cartService.deleteProductFromCart(plantId);
        return ResponseEntity.ok(status);
    }
}