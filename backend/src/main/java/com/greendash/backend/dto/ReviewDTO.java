package com.greendash.backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReviewDTO {
    private Long reviewId;
    private int rating;
    private String comment;
    private String username; // To display who wrote it
    private LocalDateTime createdAt;
}