package com.bookshop.management.controller;

import com.bookshop.management.dto.AuthDtos;
import com.bookshop.management.model.AppUser;
import com.bookshop.management.model.UserRole;
import com.bookshop.management.repository.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HexFormat;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository userRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final String tokenSecret;
    private static final long TOKEN_TTL_SECONDS = 60L * 60L * 24L;

    public AuthController(AppUserRepository userRepository, @Value("${bookshop.token.secret}") String tokenSecret) {
        this.userRepository = userRepository;
        if (tokenSecret == null || tokenSecret.isBlank()) {
            throw new IllegalStateException("bookshop.token.secret must be configured");
        }
        this.tokenSecret = tokenSecret;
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
        String token = generateSignedToken(user);
        return new AuthDtos.AuthResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), token);
    }

    private String generateSignedToken(AppUser user) {
        long exp = (System.currentTimeMillis() / 1000L) + TOKEN_TTL_SECONDS;
        String payload = String.format("{\"sub\":%d,\"email\":\"%s\",\"role\":\"%s\",\"exp\":%d}",
                user.getId(), user.getEmail(), user.getRole().name(), exp);
        String encodedPayload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        String signature = hmacSha256Hex(encodedPayload, tokenSecret);
        return encodedPayload + "." + signature;
    }

    private String hmacSha256Hex(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] signature = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(signature);
        } catch (Exception e) {
            throw new IllegalStateException("Token signing failed", e);
        }
    }
}
