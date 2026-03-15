package com.greendash.backend.service.impl;

import com.greendash.backend.dto.JwtResponse; // Import JwtResponse
import com.greendash.backend.dto.LoginRequest;
import com.greendash.backend.dto.SignupRequest;
import com.greendash.backend.enums.AppRole;
import com.greendash.backend.model.Role;
import com.greendash.backend.model.User;
import com.greendash.backend.repository.RoleRepository;
import com.greendash.backend.repository.UserRepository;
import com.greendash.backend.security.JwtUtils;
import com.greendash.backend.security.UserDetailsImpl; // Import UserDetailsImpl
import com.greendash.backend.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtils jwtUtils;

    @Override
    public String registerUser(SignupRequest signupRequest) {
        // 1. Check if Email Exists (Smart Role Upgrade)
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            User existingUser = userRepository.findByEmail(signupRequest.getEmail()).get();

            Set<String> strRoles = signupRequest.getRole();
            Role newRole;

            if (strRoles != null && strRoles.contains("seller")) {
                newRole = roleRepository.findByName(AppRole.ROLE_SELLER)
                        .orElseThrow(() -> new RuntimeException("Error: Role SELLER not found."));
            } else {
                newRole = roleRepository.findByName(AppRole.ROLE_CUSTOMER)
                        .orElseThrow(() -> new RuntimeException("Error: Role CUSTOMER not found."));
            }

            if (existingUser.getRoles().contains(newRole)) {
                throw new RuntimeException("Error: You already have a " + newRole.getName() + " account with this email!");
            }

            existingUser.getRoles().add(newRole);
            userRepository.save(existingUser);
            return "Account Upgraded! You are now also a " + newRole.getName();
        }

        // 2. Standard New User Registration
        if (userRepository.existsByUsername(signupRequest.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }

        User user = new User(signupRequest.getUsername(),
                signupRequest.getEmail(),
                passwordEncoder.encode(signupRequest.getPassword()));

        Set<String> strRoles = signupRequest.getRole();
        Set<Role> roles = new HashSet<>();

        if (strRoles == null) {
            Role userRole = roleRepository.findByName(AppRole.ROLE_CUSTOMER)
                    .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
            roles.add(userRole);
        } else {
            strRoles.forEach(role -> {
                switch (role) {
                    case "admin":
                        Role adminRole = roleRepository.findByName(AppRole.ROLE_ADMIN)
                                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                        roles.add(adminRole);
                        break;
                    case "seller":
                        Role modRole = roleRepository.findByName(AppRole.ROLE_SELLER)
                                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                        roles.add(modRole);
                        break;
                    default:
                        Role userRole = roleRepository.findByName(AppRole.ROLE_CUSTOMER)
                                .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
                        roles.add(userRole);
                }
            });
        }

        user.setRoles(roles);
        user.setCreatedDate(LocalDateTime.now());
        user.setVerified(true);
        userRepository.save(user);

        return "User registered successfully!";
    }

    @Override
    public JwtResponse loginUser(LoginRequest loginRequest) {
        // 1. Authenticate
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        // 2. Generate Token
        String jwt = jwtUtils.generateJwtToken(authentication);

        // 3. Get User Details & Roles
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());

        // 4. Return Full Response
        return new JwtResponse(jwt,
                userDetails.getId(),
                userDetails.getUsername(),
                userDetails.getEmail(),
                roles);
    }
}