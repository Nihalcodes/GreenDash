    package com.greendash.backend.model;

    import jakarta.persistence.*;
    import lombok.AllArgsConstructor;
    import lombok.Data;
    import lombok.NoArgsConstructor;

    @Entity
    @Table(name = "order_items")
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public class OrderItem {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long orderItemId;

        @ManyToOne
        @JoinColumn(name = "plant_id")
        private Plant plant;

        @ManyToOne
        @JoinColumn(name = "order_id")
        private Order order;

        private Integer quantity;
        private Double discount;
        private Double orderedProductPrice;

        // Helper for PDF Invoice
        public Double getSubTotal() {
            return (orderedProductPrice != null ? orderedProductPrice : 0.0) * (quantity != null ? quantity : 0);
        }
    }