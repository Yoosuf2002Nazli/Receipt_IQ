package com.bookshop.management.controller;

import com.bookshop.management.model.*;
import com.bookshop.management.repository.AppUserRepository;
import com.bookshop.management.repository.BookOrderRepository;
import com.bookshop.management.repository.BookRepository;
import com.bookshop.management.repository.CartItemRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class OrderController {

    private final BookOrderRepository orderRepository;
    private final AppUserRepository userRepository;
    private final BookRepository bookRepository;
    private final CartItemRepository cartItemRepository;

    public OrderController(BookOrderRepository orderRepository, AppUserRepository userRepository,
                           BookRepository bookRepository, CartItemRepository cartItemRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
        this.cartItemRepository = cartItemRepository;
    }

    @PostMapping("/orders/place")
    @Transactional
    public BookOrder placeOrder(@RequestParam Long userId) {
        AppUser user = userRepository.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        List<CartItem> cartItems = cartItemRepository.findByUserId(userId);
        if (cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        BookOrder order = new BookOrder();
        order.setUser(user);
        order.setStatus(OrderStatus.PLACED);

        BigDecimal total = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            Book book = cartItem.getBook();
            int quantity = cartItem.getQuantity();

            if (book.getStock() < quantity) {
                throw new IllegalArgumentException("Insufficient stock for book: " + book.getTitle());
            }

            book.setStock(book.getStock() - quantity);

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setBook(book);
            item.setQuantity(quantity);
            item.setUnitPrice(book.getPrice());
            item.setLineTotal(book.getPrice().multiply(BigDecimal.valueOf(quantity)));

            order.getItems().add(item);
            total = total.add(item.getLineTotal());
        }

        bookRepository.saveAll(cartItems.stream().map(CartItem::getBook).toList());
        order.setTotalAmount(total);
        BookOrder saved = orderRepository.save(order);
        cartItemRepository.deleteByUserId(userId);
        return saved;
    }

    @GetMapping("/orders")
    public List<BookOrder> listUserOrders(@RequestParam Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new IllegalArgumentException("User not found");
        }
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @GetMapping("/admin/orders")
    public List<BookOrder> listAllOrders() {
        return orderRepository.findAll();
    }
}
