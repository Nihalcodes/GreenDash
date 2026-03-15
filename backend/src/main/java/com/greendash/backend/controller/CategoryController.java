package com.greendash.backend.controller;

import com.greendash.backend.model.Category;
import com.greendash.backend.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public/categories")
public class CategoryController {

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    public ResponseEntity<List<Category>> getAllCategories() {
        try {
            List<Category> categories = categoryRepository.findAll();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    // --- ADD THIS NEW METHOD ---
    @PostMapping
    public ResponseEntity<Category> createCategory(@RequestBody Category category) {
        try {
            // Basic validation
            if (category.getCategoryName() == null || category.getCategoryName().trim().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }

            // Save new category
            Category savedCategory = categoryRepository.save(category);
            return ResponseEntity.ok(savedCategory);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}