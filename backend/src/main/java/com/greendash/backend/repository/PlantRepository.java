package com.greendash.backend.repository;

import com.greendash.backend.model.Plant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query; // Import Query
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PlantRepository extends JpaRepository<Plant, Long> {

    // 1. Search by Name (Case Insensitive)
    List<Plant> findByPlantNameContainingIgnoreCase(String keyword);

    // 2. Filter by Category
    List<Plant> findByCategory_CategoryId(Long categoryId);

    // 3. Find by Seller (Fixed using @Query)
    // This maps the method argument (?1) to p.seller.userId explicitly
    @Query("SELECT p FROM Plant p WHERE p.seller.userId = ?1")
    List<Plant> findBySellerId(Long sellerId);
}