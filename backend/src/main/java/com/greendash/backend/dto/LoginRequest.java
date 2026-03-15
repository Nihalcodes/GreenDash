package com.greendash.backend.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String username;
    private String password;

    // --- ADD THIS FIELD ---
    private String token;
}