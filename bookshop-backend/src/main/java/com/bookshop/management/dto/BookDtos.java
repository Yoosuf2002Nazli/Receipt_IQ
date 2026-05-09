package com.bookshop.management.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public class BookDtos {

    public record UpsertCategoryRequest(@NotBlank String name) {}

    public record UpsertBookRequest(
            @NotBlank String title,
            @NotBlank String author,
            @NotBlank String isbn,
            @NotNull @DecimalMin("0.0") BigDecimal price,
            @NotNull @Min(0) Integer stock,
            @NotNull Long categoryId
    ) {}

    public record AddToCartRequest(@NotNull Long userId, @NotNull Long bookId, @NotNull @Min(1) Integer quantity) {}

    public record UpdateCartItemRequest(@NotNull Long userId, @NotNull @Min(1) Integer quantity) {}
}
