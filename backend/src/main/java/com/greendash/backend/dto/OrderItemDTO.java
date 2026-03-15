package com.greendash.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class OrderItemDTO {
    private Long orderItemId;
    private Long plantId;
    private String plantName; // <--- The Frontend needs this!
    private String image;     // <--- The Frontend needs this!
    private Integer quantity;
    private Double orderedProductPrice;
    private Double subTotal;
}