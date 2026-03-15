package com.greendash.backend.service;

import com.greendash.backend.dto.JwtResponse; // Import this
import com.greendash.backend.dto.LoginRequest;
import com.greendash.backend.dto.SignupRequest;

public interface AuthService {
    String registerUser(SignupRequest signupRequest);

    // Changed return type from LoginRequest to JwtResponse
    JwtResponse loginUser(LoginRequest loginRequest);
}