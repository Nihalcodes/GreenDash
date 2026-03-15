package com.greendash.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
public class CartDTO {
    private Long cartId;
    private Double totalPrice;
    private List<CartItemDTO> products;
}