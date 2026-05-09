package com.bookshop.management.repository;

import com.bookshop.management.model.AppUser;
import com.bookshop.management.model.Book;
import com.bookshop.management.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);

    Optional<CartItem> findByUserAndBook(AppUser user, Book book);

    void deleteByUserId(Long userId);
}
