package com.greendash.backend.config;

import com.greendash.backend.model.Category;
import com.greendash.backend.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private CategoryRepository categoryRepository;

    @Override
    public void run(String... args) throws Exception {
        // Only run if the table is empty
        if (categoryRepository.count() == 0) {
            Category indoor = new Category();
            indoor.setCategoryName("Indoor Plants");
            categoryRepository.save(indoor);

            Category outdoor = new Category();
            outdoor.setCategoryName("Outdoor Plants");
            categoryRepository.save(outdoor);

            Category succulents = new Category();
            succulents.setCategoryName("Succulents");
            categoryRepository.save(succulents);

            System.out.println(">>> GreenDash: Default categories initialized.");
        }
    }
}