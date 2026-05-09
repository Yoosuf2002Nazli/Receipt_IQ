# Bookshop Management System

This repository now contains a beginner-friendly **Bookshop Management System** setup with:

- **Frontend:** PHP + HTML/CSS/JavaScript (`/bookshop-frontend`)
- **Backend:** Spring Boot REST API (`/bookshop-backend`)
- **Database:** MySQL-ready configuration (with local H2 fallback)
- **API Testing:** Postman collection (`/postman/bookshop-management-system.postman_collection.json`)
- **Version Control:** GitHub workflow via branches and pull requests

---

## Project Structure

```text
bookshop-backend/   # Spring Boot backend (Auth, Categories, Books, Cart, Orders, Users/Admin)
bookshop-frontend/  # PHP frontend starter consuming backend APIs
postman/            # Postman collection
backend/            # Existing legacy Node backend from original Receipt_IQ project
```

---

## Quick Start

### 1) Run backend (Spring Boot)

`BOOKSHOP_TOKEN_SECRET` is mandatory for backend startup.

```bash
cd bookshop-backend
mvn spring-boot:run
```

By default it runs with in-memory H2. To run with MySQL:

```bash
export SPRING_PROFILES_ACTIVE=mysql
export BOOKSHOP_DB_URL='jdbc:mysql://localhost:3306/bookshop_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
export BOOKSHOP_DB_USER='root'
export BOOKSHOP_DB_PASSWORD='root'
export BOOKSHOP_TOKEN_SECRET='replace-with-a-long-random-secret'
mvn spring-boot:run
```

For local H2 mode (without MySQL), still set:

```bash
export BOOKSHOP_TOKEN_SECRET='replace-with-a-long-random-secret'
```

### 2) Run frontend (PHP)

```bash
cd bookshop-frontend
php -S localhost:9000
```

Open: `http://localhost:9000`

If needed, point frontend to backend URL:

```bash
export BOOKSHOP_API_BASE='http://localhost:8080/api'
php -S localhost:9000
```

Optional CORS origins override for backend:

```bash
export BOOKSHOP_CORS_ALLOWED_ORIGINS='http://localhost:9000,http://127.0.0.1:9000,http://localhost:5173'
```

### 3) Test APIs in Postman

Import:

```text
postman/bookshop-management-system.postman_collection.json
```

---

## Implemented Core Modules

- Auth (`/api/auth/register`, `/api/auth/login`)
- Categories (`/api/categories`)
- Books (`/api/books`)
- Cart (`/api/cart`)
- Orders (`/api/orders`, `/api/admin/orders`)
- Users/Admin (`/api/users`, `/api/admin/users`)

---

## Notes

- This is a starter implementation intended for beginner learning and extension.
- The original Receipt_IQ frontend remains in the root folder and can still be built with Node/Vite if needed.
