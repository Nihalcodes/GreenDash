    package com.greendash.backend.model;

    import jakarta.persistence.*; // This is the CRITICAL import
    import jakarta.validation.constraints.DecimalMin;
    import jakarta.validation.constraints.Min;
    import jakarta.validation.constraints.NotBlank;
    import lombok.AllArgsConstructor;
    import lombok.Data;
    import lombok.NoArgsConstructor;

    @Entity  // <--- This MUST be here
    @Table(name = "plants")
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public class Plant {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long plantId;

        @NotBlank(message = "Plant name is required")
        private String plantName;

        @NotBlank(message = "Description is required")
        @Column(length = 1000)
        private String description;

        @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
        private double price;

        @DecimalMin(value = "0.0", inclusive = false, message = "Discounted Price must be greater than 0")
        private double specialPrice;

        @Min(value = 0, message = "Stock cannot be negative")
        private Integer quantity;

        private String image;

        @ManyToOne(fetch = FetchType.LAZY)
        @JoinColumn(name = "seller_id")
        private User seller;

        @ManyToOne(fetch = FetchType.EAGER)
        @JoinColumn(name = "category_id")
        private Category category;
    }