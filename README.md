# 🧑‍💼 User Management API

A RESTful API for managing users, built with **Node.js** and **Express**. Features full CRUD operations, JWT authentication, input validation, logging middleware, and role-based access control.

---

## 🚀 Features

- **CRUD Endpoints** — Create, Read, Update, Delete users
- **JWT Authentication** — Secure login with token-based auth
- **Role-Based Access Control** — Admin vs. regular user permissions
- **Input Validation** — Field-level validation with descriptive error messages
- **Logging Middleware** — Custom request logger + Morgan HTTP logger
- **Security Middleware** — Helmet (secure headers) + CORS
- **Error Handling** — Global error handler + 404 handler

---

## 📁 Project Structure

```
user-management-api/
├── src/
│   ├── data/
│   │   └── store.js          # In-memory data store (simulates DB)
│   ├── middleware/
│   │   ├── auth.js           # JWT authentication & admin guard
│   │   ├── logger.js         # Custom request logging middleware
│   │   └── errorHandler.js   # Global error & 404 handlers
│   ├── routes/
│   │   ├── authRoutes.js     # POST /api/auth/login
│   │   └── userRoutes.js     # GET/POST/PUT/DELETE /api/users
│   ├── validators/
│   │   └── userValidator.js  # express-validator rules
│   └── index.js              # App entry point
├── tests/
│   └── users.test.js         # Jest + Supertest test suite
├── logs/                     # Auto-generated request logs
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Setup & Installation

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/user-management-api.git
cd user-management-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and set your values:

```env
PORT=3000
JWT_SECRET=your_super_secret_key
NODE_ENV=development
```

### 4. Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The server starts at `http://localhost:3000`.

---

## 🔑 Authentication

All `/api/users` endpoints require a valid JWT token in the `Authorization` header:

```
Authorization: Bearer <token>
```

### Login to get a token

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "1", "name": "Alice Johnson", "role": "admin" }
}
```

### Default Seed Users

| Email                  | Password      | Role  |
|------------------------|---------------|-------|
| alice@example.com      | password123   | admin |
| bob@example.com        | password456   | user  |

---

## 📡 API Endpoints

### Users

| Method   | Endpoint          | Description              | Auth Required | Admin Only |
|----------|-------------------|--------------------------|---------------|------------|
| `GET`    | `/api/users`      | Get all users            | ✅            | ❌         |
| `GET`    | `/api/users/:id`  | Get user by ID           | ✅            | ❌         |
| `POST`   | `/api/users`      | Create a new user        | ✅            | ✅         |
| `PUT`    | `/api/users/:id`  | Update a user            | ✅            | ❌ (self)  |
| `DELETE` | `/api/users/:id`  | Delete a user            | ✅            | ✅         |

### Query Parameters (GET /api/users)

| Param    | Description                          | Example                  |
|----------|--------------------------------------|--------------------------|
| `role`   | Filter by role (`user` or `admin`)   | `?role=admin`            |
| `search` | Search by name or email              | `?search=alice`          |

---

## 📝 Request & Response Examples

### Create User (POST /api/users)

```http
POST /api/users
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secure123",
  "role": "user"
}
```

**201 Created:**
```json
{
  "success": true,
  "message": "User created successfully.",
  "user": {
    "id": "abc-123",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**400 Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address." },
    { "field": "password", "message": "Password must contain at least one number." }
  ]
}
```

### Update User (PUT /api/users/:id)

```http
PUT /api/users/abc-123
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith"
}
```

### Delete User (DELETE /api/users/:id)

```http
DELETE /api/users/abc-123
Authorization: Bearer <admin_token>
```

---

## 🛡️ Validation Rules

| Field      | Rules                                                     |
|------------|-----------------------------------------------------------|
| `name`     | Required, 2–50 characters                                 |
| `email`    | Required, valid email format, must be unique              |
| `password` | Required, min 6 chars, must contain at least one number   |
| `role`     | Optional, must be `"user"` or `"admin"`                   |

---

## 🔧 Middleware

| Middleware      | Purpose                                           |
|-----------------|---------------------------------------------------|
| `helmet`        | Sets secure HTTP headers                          |
| `cors`          | Enables cross-origin requests                     |
| `morgan`        | Third-party HTTP request logger (console)         |
| `logger.js`     | Custom logger — writes to `logs/api.log`          |
| `auth.js`       | Verifies JWT; blocks unauthorized requests        |
| `errorHandler`  | Catches all errors and returns structured JSON    |
| `notFound`      | Returns 404 for unmatched routes                  |

---

## 🧪 Running Tests

```bash
npm test
```

The test suite uses **Jest** and **Supertest** and covers:

- Login with valid/invalid credentials
- Fetching all users and by ID
- Creating users (success, validation failure, duplicate email)
- Updating users
- Deleting users (and verifying deletion)

---

## 🤖 Copilot Usage

GitHub Copilot was used throughout this project to:

- **Generate boilerplate** — Express app setup, middleware wiring
- **Debug logic** — Catching edge cases in validation (e.g. duplicate emails, self-deletion guard)
- **Write test cases** — Suggesting assertions for auth, CRUD, and error paths
- **Improve error messages** — Clearer, more descriptive API responses

---

## 📄 License

MIT
