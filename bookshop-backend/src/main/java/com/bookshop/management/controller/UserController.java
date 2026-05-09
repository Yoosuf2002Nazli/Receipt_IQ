package com.bookshop.management.controller;

import com.bookshop.management.dto.AuthDtos;
import com.bookshop.management.model.AppUser;
import com.bookshop.management.repository.AppUserRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class UserController {

    private final AppUserRepository userRepository;

    public UserController(AppUserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/users/{id}")
    public AppUser getUser(@PathVariable Long id) {
        return userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    @GetMapping("/admin/users")
    public List<AppUser> listUsers() {
        return userRepository.findAll();
    }

    @PutMapping("/admin/users/{id}/role")
    public AppUser updateRole(@PathVariable Long id, @Valid @RequestBody AuthDtos.UpdateRoleRequest request) {
        AppUser user = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setRole(request.role());
        return userRepository.save(user);
    }
}
