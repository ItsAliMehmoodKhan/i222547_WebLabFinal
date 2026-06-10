# Library Management System — Backend API

A RESTful backend for a library management system built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)**. Supports three user roles — Member, Librarian, and Admin — with JWT-based authentication and role-based access control.

---

## Project Structure

```
library-management-system/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Register, login, profile, password reset
│   ├── bookController.js      # Catalog CRUD + book search
│   ├── borrowController.js    # Borrow, return, renew, overdue
│   └── memberController.js    # View members, suspend/activate
├── middleware/
│   ├── authMiddleware.js      # JWT protect + role authorize
│   └── validate.js            # express-validator error handler
├── models/
│   ├── User.js                # User schema (member/librarian/admin)
│   ├── Book.js                # Book schema
│   └── Borrow.js              # Borrow record schema
├── routes/
│   ├── authRoutes.js
│   ├── bookRoutes.js
│   ├── catalogRoutes.js
│   ├── borrowRoutes.js
│   └── memberRoutes.js
├── utils/
│   └── generateToken.js       # JWT token generator
├── .env.example
├── seed.js                    # Database seeder
├── server.js                  # Express app entry point
└── package.json
```

---

## Prerequisites

- **Node.js** v18+ — https://nodejs.org
- **MongoDB** — running locally on port 27017, or a MongoDB Atlas URI
- **Postman** — for API testing

---

## Setup Instructions

### 1. Install dependencies

```bash
cd library-management-system
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and update values if needed:

```bash
cp .env.example .env
```

Default `.env`:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
```

> If using MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.

### 3. Seed the database

This creates the required admin and librarian accounts plus 5 sample books:

```bash
node seed.js
```

Expected output:
```
MongoDB connected for seeding...
Admin created: admin@library.com
Librarian created: librarian@library.com
5 sample books added.

✅ Seeding complete!
─────────────────────────────────────
Admin     → admin@library.com       / Admin@1234
Librarian → librarian@library.com   / Lib@1234
─────────────────────────────────────
```

### 4. Start the server

```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

Server will run at: **http://localhost:5000**

---

## Role Permissions Summary

| Feature                   | Member | Librarian | Admin |
|---------------------------|:------:|:---------:|:-----:|
| Login / Logout            | ✅     | ✅        | ✅    |
| Register                  | ✅     | ❌        | ❌    |
| Update Profile            | ✅     | ✅        | ✅    |
| Reset Password            | ✅     | ✅        | ✅    |
| Search Books              | ✅     | ✅        | ✅    |
| Borrow Book               | ✅     | ❌        | ❌    |
| View Borrow History       | ✅ own | ✅ all    | ❌    |
| Return Book               | ✅ own | ✅ any    | ❌    |
| Renew Borrowing           | ✅     | ❌        | ❌    |
| Add New Book              | ❌     | ✅        | ✅    |
| Update Book Details       | ❌     | ✅        | ✅    |
| Delete Book               | ❌     | ❌        | ✅    |
| View All Books            | ✅     | ✅        | ✅    |
| View All Members          | ❌     | ✅        | ✅    |
| Suspend/Activate Members  | ❌     | ❌        | ✅    |
| View Overdue Borrowings   | ❌     | ✅        | ✅    |

---

## API Endpoints

### Authentication (All Users)

| Method | Endpoint                    | Description              | Auth Required |
|--------|-----------------------------|--------------------------|:-------------:|
| POST   | `/api/auth/register`        | Member self-registration | No            |
| POST   | `/api/auth/login`           | Login (any role)         | No            |
| GET    | `/api/auth/profile`         | Get own profile          | Yes           |
| PATCH  | `/api/auth/profile`         | Update own profile       | Yes           |
| PATCH  | `/api/auth/reset-password`  | Change own password      | Yes           |

### Books (All Authenticated Users)

| Method | Endpoint     | Description                    | Auth Required |
|--------|--------------|--------------------------------|:-------------:|
| GET    | `/api/books` | Search / list all books        | Yes           |

### Borrowing (Member / Librarian)

| Method | Endpoint                    | Description                          | Roles           |
|--------|-----------------------------|--------------------------------------|-----------------|
| POST   | `/api/borrow`               | Borrow a book                        | Member          |
| GET    | `/api/borrow`               | View borrow history                  | Member/Librarian|
| PATCH  | `/api/borrow/:id/return`    | Return a borrowed book               | Member/Librarian|
| PATCH  | `/api/borrow/:id/renew`     | Renew borrowing period               | Member          |
| GET    | `/api/borrow/overdue`       | View all overdue borrowings          | Librarian/Admin |

### Catalog Management (Librarian / Admin)

| Method | Endpoint          | Description          | Roles           |
|--------|-------------------|----------------------|-----------------|
| POST   | `/api/catalog`    | Add new book         | Librarian/Admin |
| PATCH  | `/api/catalog/:id`| Update book details  | Librarian/Admin |
| DELETE | `/api/catalog/:id`| Delete a book        | Admin only      |

### Member Management (Librarian / Admin)

| Method | Endpoint                    | Description                    | Roles           |
|--------|-----------------------------|--------------------------------|-----------------|
| GET    | `/api/members`              | View all members               | Librarian/Admin |
| PATCH  | `/api/members/:id/status`   | Suspend or activate a member   | Admin only      |

---

## Testing with Postman — Step-by-Step Guide

### Setup

1. Open Postman
2. Set base URL variable: `http://localhost:5000`
3. For all protected routes, add the header:
   ```
   Authorization: Bearer <your_token_here>
   ```

---

### STEP 1: Register a New Member

**POST** `http://localhost:5000/api/auth/register`

Headers:
```
Content-Type: application/json
```

Body (raw JSON):
```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "password": "Alice@123",
  "phone": "03001234567",
  "address": "123 Main Street, Islamabad"
}
```

Expected: `201` with user object and JWT token.

---

### STEP 2: Login as Admin

**POST** `http://localhost:5000/api/auth/login`

```json
{
  "email": "admin@library.com",
  "password": "Admin@1234"
}
```

> Copy the `token` from the response. Use it as `Bearer <token>` for admin requests.

---

### STEP 3: Login as Librarian

**POST** `http://localhost:5000/api/auth/login`

```json
{
  "email": "librarian@library.com",
  "password": "Lib@1234"
}
```

> Copy this token for librarian requests.

---

### STEP 4: Login as Member

**POST** `http://localhost:5000/api/auth/login`

```json
{
  "email": "alice@example.com",
  "password": "Alice@123"
}
```

> Copy this token for member requests.

---

### STEP 5: Get Own Profile (any logged-in user)

**GET** `http://localhost:5000/api/auth/profile`

Headers:
```
Authorization: Bearer <any_token>
```

Expected: `200` with user profile object.

---

### STEP 6: Update Profile

**PATCH** `http://localhost:5000/api/auth/profile`

Headers: `Authorization: Bearer <any_token>`

Body:
```json
{
  "name": "Alice Smith",
  "phone": "03009876543"
}
```

---

### STEP 7: Reset Password

**PATCH** `http://localhost:5000/api/auth/reset-password`

Headers: `Authorization: Bearer <member_token>`

Body:
```json
{
  "currentPassword": "Alice@123",
  "newPassword": "NewPass@456"
}
```

---

### STEP 8: Search / List All Books

**GET** `http://localhost:5000/api/books`

Headers: `Authorization: Bearer <any_token>`

Optional query parameters:
- `?search=gatsby` — search by title or author
- `?genre=Fiction`
- `?author=Orwell`
- `?page=1&limit=5`

Full example: `http://localhost:5000/api/books?search=1984`

Expected: `200` with array of books.

---

### STEP 9: Add a New Book (Librarian or Admin)

**POST** `http://localhost:5000/api/catalog`

Headers: `Authorization: Bearer <librarian_token>`

Body:
```json
{
  "title": "Design Patterns",
  "author": "Gang of Four",
  "isbn": "978-0201633610",
  "genre": "Technology",
  "description": "Elements of reusable object-oriented software.",
  "publishedYear": 1994,
  "totalCopies": 4
}
```

Expected: `201` with book object.

---

### STEP 10: Update a Book (Librarian or Admin)

**PATCH** `http://localhost:5000/api/catalog/<book_id>`

Headers: `Authorization: Bearer <librarian_token>`

Body (only include fields to update):
```json
{
  "totalCopies": 6,
  "description": "Updated description here."
}
```

> Get `book_id` from the GET /api/books response.

---

### STEP 11: Borrow a Book (Member only)

**POST** `http://localhost:5000/api/borrow`

Headers: `Authorization: Bearer <member_token>`

Body:
```json
{
  "bookId": "<book_id_from_GET_books>"
}
```

Expected: `201` with borrow record. Note the `_id` — you'll need it for return/renew.

---

### STEP 12: View Own Borrow History (Member)

**GET** `http://localhost:5000/api/borrow`

Headers: `Authorization: Bearer <member_token>`

Expected: `200` with list of borrow records for this member.

---

### STEP 13: View All Borrow History (Librarian)

**GET** `http://localhost:5000/api/borrow`

Headers: `Authorization: Bearer <librarian_token>`

Expected: `200` with all borrow records across all members.

---

### STEP 14: Renew a Borrow (Member only)

**PATCH** `http://localhost:5000/api/borrow/<borrow_id>/renew`

Headers: `Authorization: Bearer <member_token>`

No body required.

Expected: `200` with updated borrow record showing new due date. Max 2 renewals allowed.

---

### STEP 15: Return a Book (Member or Librarian)

**PATCH** `http://localhost:5000/api/borrow/<borrow_id>/return`

Headers: `Authorization: Bearer <member_token>`

No body required.

Expected: `200` confirming return. Available copies of the book will increment.

---

### STEP 16: View All Overdue Borrowings (Librarian or Admin)

**GET** `http://localhost:5000/api/borrow/overdue`

Headers: `Authorization: Bearer <librarian_token>`

Expected: `200` with list of all overdue borrows (dueDate < today and not yet returned).

---

### STEP 17: View All Members (Librarian or Admin)

**GET** `http://localhost:5000/api/members`

Headers: `Authorization: Bearer <librarian_token>`

Expected: `200` with list of all member accounts.

---

### STEP 18: Suspend a Member (Admin only)

**PATCH** `http://localhost:5000/api/members/<member_id>/status`

Headers: `Authorization: Bearer <admin_token>`

Body:
```json
{
  "isActive": false
}
```

Expected: `200`. The member will receive a 403 on next login attempt.

---

### STEP 19: Activate a Member (Admin only)

**PATCH** `http://localhost:5000/api/members/<member_id>/status`

Headers: `Authorization: Bearer <admin_token>`

Body:
```json
{
  "isActive": true
}
```

---

### STEP 20: Delete a Book (Admin only)

**DELETE** `http://localhost:5000/api/catalog/<book_id>`

Headers: `Authorization: Bearer <admin_token>`

Expected: `200` confirming deletion.
> Note: Books with active borrows cannot be deleted.

---

## Testing Access Control (Negative Tests)

These should all return `403 Forbidden`:

| Test | What to do |
|------|------------|
| Member tries to add a book | POST `/api/catalog` with member token |
| Librarian tries to delete a book | DELETE `/api/catalog/:id` with librarian token |
| Member tries to view all members | GET `/api/members` with member token |
| Librarian tries to suspend a member | PATCH `/api/members/:id/status` with librarian token |
| Member tries to view overdue borrows | GET `/api/borrow/overdue` with member token |
| No token at all | Any protected route without Authorization header → `401` |

---

## HTTP Status Code Reference

| Code | Meaning |
|------|---------|
| 200  | OK — request succeeded |
| 201  | Created — resource created |
| 400  | Bad Request — validation error or invalid data |
| 401  | Unauthorized — missing or invalid token |
| 403  | Forbidden — authenticated but insufficient role |
| 404  | Not Found — resource does not exist |
| 500  | Internal Server Error |

---

## Business Rules

- **Borrow period**: 14 days by default
- **Renewals**: Maximum 2 renewals per borrow; each extends due date by 7 days
- **Duplicate borrow**: A member cannot borrow the same book twice simultaneously
- **Available copies**: Automatically decremented on borrow, incremented on return
- **Book deletion**: Blocked if any copies are currently borrowed
- **Suspended accounts**: Cannot log in; receive `403` on protected routes
