package com.greendash.backend.repository;

import com.greendash.backend.model.Address;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AddressRepository extends JpaRepository<Address, Long> {
    // Finds all addresses for a specific user (Useful for the checkout page)
    List<Address> findByUser_UserId(Long userId);
}