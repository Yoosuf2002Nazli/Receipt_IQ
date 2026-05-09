package com.bookshop.management.dto;

import com.bookshop.management.model.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AuthDtos {

    public record RegisterRequest(@NotBlank String name, @Email @NotBlank String email, @NotBlank String password) {}

    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}

    public record AuthResponse(Long id, String name, String email, UserRole role, String token) {}

    public record UpdateRoleRequest(@NotNull UserRole role) {}
}
