package com.greendash.backend.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PlantDTO {
    private Long plantId;
    private String plantName;
    private String description;
    private double price;
    private double specialPrice;
    private Integer quantity;
    private String image; // Just the filename
    private Long categoryId;
    private String categoryName;
    private String sellerName;
}