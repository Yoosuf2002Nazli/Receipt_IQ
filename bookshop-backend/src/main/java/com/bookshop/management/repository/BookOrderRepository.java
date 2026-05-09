package com.bookshop.management.repository;

import com.bookshop.management.model.BookOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookOrderRepository extends JpaRepository<BookOrder, Long> {
    List<BookOrder> findByUserIdOrderByCreatedAtDesc(Long userId);
}
