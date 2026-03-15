package com.greendash.backend.repository;

import com.greendash.backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByPlant_PlantIdOrderByCreatedAtDesc(Long plantId);
}