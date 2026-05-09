<?php
$apiBase = getenv('BOOKSHOP_API_BASE') ?: 'http://localhost:8080/api';
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bookshop Management System</title>
    <link rel="stylesheet" href="assets/styles.css" />
</head>
<body>
<div class="container">
    <header>
        <h1>Bookshop Management System</h1>
        <p>Beginner starter frontend (PHP + HTML/CSS/JS) consuming Spring Boot REST APIs.</p>
    </header>

    <section class="card">
        <h2>Auth</h2>
        <div class="grid">
            <input id="name" placeholder="Name" />
            <input id="email" placeholder="Email" />
            <input id="password" type="password" placeholder="Password" />
            <button onclick="registerUser()">Register</button>
            <button onclick="loginUser()">Login</button>
        </div>
        <p id="authResult"></p>
    </section>

    <section class="card">
        <h2>Categories</h2>
        <div class="row">
            <input id="categoryName" placeholder="Category name" />
            <button onclick="createCategory()">Add Category</button>
            <button onclick="loadCategories()">Refresh</button>
        </div>
        <p id="categoryResult"></p>
        <ul id="categoryList"></ul>
    </section>

    <section class="card">
        <h2>Books</h2>
        <div class="grid">
            <input id="bookTitle" placeholder="Title" />
            <input id="bookAuthor" placeholder="Author" />
            <input id="bookIsbn" placeholder="ISBN" />
            <input id="bookPrice" type="number" step="0.01" placeholder="Price" />
            <input id="bookStock" type="number" placeholder="Stock" />
            <input id="bookCategoryId" type="number" placeholder="Category ID" />
            <button onclick="createBook()">Add Book</button>
            <button onclick="loadBooks()">Refresh</button>
        </div>
        <p id="bookResult"></p>
        <ul id="bookList"></ul>
    </section>

    <section class="card">
        <h2>Cart & Orders</h2>
        <div class="row">
            <input id="userId" type="number" placeholder="User ID" />
            <input id="cartBookId" type="number" placeholder="Book ID" />
            <input id="cartQty" type="number" placeholder="Quantity" value="1" />
            <button onclick="addToCart()">Add to Cart</button>
            <button onclick="loadCart()">View Cart</button>
            <button onclick="placeOrder()">Place Order</button>
            <button onclick="loadOrders()">My Orders</button>
        </div>
        <pre id="cartOrderOutput"></pre>
    </section>
</div>

<script>
    window.BOOKSHOP_API_BASE = <?= json_encode($apiBase, JSON_UNESCAPED_SLASHES) ?>;
</script>
<script src="assets/app.js"></script>
</body>
</html>
