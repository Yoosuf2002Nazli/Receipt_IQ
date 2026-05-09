package com.bookshop.management.controller;

import com.bookshop.management.dto.BookDtos;
import com.bookshop.management.model.AppUser;
import com.bookshop.management.model.Book;
import com.bookshop.management.model.CartItem;
import com.bookshop.management.repository.AppUserRepository;
import com.bookshop.management.repository.BookRepository;
import com.bookshop.management.repository.CartItemRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartItemRepository cartItemRepository;
    private final AppUserRepository userRepository;
    private final BookRepository bookRepository;

    public CartController(CartItemRepository cartItemRepository, AppUserRepository userRepository, BookRepository bookRepository) {
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
    }

    @GetMapping
    public List<CartItem> listCart(@RequestParam Long userId) {
        requireUser(userId);
        return cartItemRepository.findByUserId(userId);
    }

    @PostMapping("/items")
    public CartItem addItem(@Valid @RequestBody BookDtos.AddToCartRequest request) {
        AppUser user = requireUser(request.userId());
        Book book = requireBook(request.bookId());

        CartItem item = cartItemRepository.findByUserAndBook(user, book).orElseGet(CartItem::new);
        item.setUser(user);
        item.setBook(book);
        int existing = item.getQuantity() == null ? 0 : item.getQuantity();
        item.setQuantity(existing + request.quantity());
        return cartItemRepository.save(item);
    }

    @PutMapping("/items/{itemId}")
    public CartItem updateItem(@PathVariable Long itemId, @Valid @RequestBody BookDtos.UpdateCartItemRequest request) {
        requireUser(request.userId());
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));
        if (!item.getUser().getId().equals(request.userId())) {
            throw new IllegalArgumentException("Cart item does not belong to user");
        }
        item.setQuantity(request.quantity());
        return cartItemRepository.save(item);
    }

    @DeleteMapping("/items/{itemId}")
    public void removeItem(@PathVariable Long itemId, @RequestParam Long userId) {
        requireUser(userId);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found"));
        if (!item.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Cart item does not belong to user");
        }
        cartItemRepository.deleteById(itemId);
    }

    private AppUser requireUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    private Book requireBook(Long bookId) {
        return bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));
    }
}
