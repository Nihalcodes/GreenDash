package com.greendash.backend.config;

import com.greendash.backend.enums.AppRole;
import com.greendash.backend.model.Role;
import com.greendash.backend.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;

@Configuration
public class DataSeeder {

    @Bean
    public CommandLineRunner initRoles(RoleRepository roleRepository) {
        return args -> {
            // Check if roles exist, if not, insert them
            if (roleRepository.count() == 0) {
                Arrays.stream(AppRole.values()).forEach(role -> {
                    roleRepository.save(new Role(null, role));
                });
                System.out.println("✅ ROLES INSERTED INTO DATABASE");
            }
        };
    }
}