package com.bookshop.management.controller;

import com.bookshop.management.dto.AuthDtos;
import com.bookshop.management.model.AppUser;
import com.bookshop.management.model.UserRole;
import com.bookshop.management.repository.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthController(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/register")
    public AuthDtos.AuthResponse register(@Valid @RequestBody AuthDtos.RegisterRequest request) {
        userRepository.findByEmailIgnoreCase(request.email()).ifPresent(u -> {
            throw new IllegalArgumentException("Email already in use");
        });

        AppUser user = new AppUser();
        user.setName(request.name().trim());
        user.setEmail(request.email().trim().toLowerCase());
        user.setPasswordHash(encoder.encode(request.password()));
        user.setRole(UserRole.CUSTOMER);
        AppUser saved = userRepository.save(user);

        return toAuthResponse(saved);
    }

    @PostMapping("/login")
    public AuthDtos.AuthResponse login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        AppUser user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        if (!encoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials");
        }

        return toAuthResponse(user);
    }

    private AuthDtos.AuthResponse toAuthResponse(AppUser user) {
        String raw = user.getId() + ":" + user.getEmail() + ":" + user.getRole();
        String token = Base64.getEncoder().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
        return new AuthDtos.AuthResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), token);
    }
}
