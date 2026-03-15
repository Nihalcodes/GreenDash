package com.greendash.backend.repository;

import com.greendash.backend.enums.AppRole;
import com.greendash.backend.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Integer> {
    Optional<Role> findByName(AppRole name);
}