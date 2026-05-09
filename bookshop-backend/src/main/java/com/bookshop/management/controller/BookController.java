package com.bookshop.management.controller;

import com.bookshop.management.dto.BookDtos;
import com.bookshop.management.model.Book;
import com.bookshop.management.model.Category;
import com.bookshop.management.repository.BookRepository;
import com.bookshop.management.repository.CategoryRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;

    public BookController(BookRepository bookRepository, CategoryRepository categoryRepository) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
    }

    @GetMapping
    public List<Book> listBooks(@RequestParam(required = false) Long categoryId) {
        if (categoryId != null) {
            return bookRepository.findByCategoryId(categoryId);
        }
        return bookRepository.findAll();
    }

    @GetMapping("/{id}")
    public Book getBook(@PathVariable Long id) {
        return bookRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Book not found"));
    }

    @PostMapping
    public Book createBook(@Valid @RequestBody BookDtos.UpsertBookRequest request) {
        Book book = new Book();
        mapBook(book, request);
        return bookRepository.save(book);
    }

    @PutMapping("/{id}")
    public Book updateBook(@PathVariable Long id, @Valid @RequestBody BookDtos.UpsertBookRequest request) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));
        mapBook(book, request);
        return bookRepository.save(book);
    }

    @DeleteMapping("/{id}")
    public void deleteBook(@PathVariable Long id) {
        if (!bookRepository.existsById(id)) {
            throw new IllegalArgumentException("Book not found");
        }
        bookRepository.deleteById(id);
    }

    private void mapBook(Book book, BookDtos.UpsertBookRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        book.setTitle(request.title().trim());
        book.setAuthor(request.author().trim());
        book.setIsbn(request.isbn().trim());
        book.setPrice(request.price());
        book.setStock(request.stock());
        book.setCategory(category);
    }
}
