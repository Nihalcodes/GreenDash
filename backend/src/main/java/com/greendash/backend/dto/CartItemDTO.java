package com.greendash.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class CartItemDTO {
    private Long cartItemId;
    private PlantDTO plant; // Nested Plant details
    private Integer quantity;
    private double discount;
    private double plantPrice; // Unit price
    private double subTotal;   // (Price * Qty)
}