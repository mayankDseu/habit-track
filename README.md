# Habit Tracker API

A production-ready REST API for personal habit tracking with streaks, built with **Node.js + TypeScript + Express + MongoDB**.

---

##  Tech Stack

| Area | Choice |
|---|---|
| Language | TypeScript (Node.js) |
| Framework | Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Date Handling | Day.js |
| Testing | Jest + Supertest |
| Rate Limiting | express-rate-limit |

---

##  Setup & Installation

### Prerequisites
- Node.js >= 18
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

### 1. Clone & install

```bash
git clone https://github.com/mayankDseu/habit-track.git
cd habit-tracker-api
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

### 3. Run

```bash
# Development (hot reload)
npm run dev

# Production
npm run build && npm start
```

### 4. Seed database (optional)

```bash
npm run seed
```

This creates a demo user:
- **Email:** `demo@example.com`
- **Password:** `password123`

### 5. Run tests

```bash
npm test
```

>  Tests require a running MongoDB instance.

---
##  Swagger Docs

### Base URL: `http://localhost:3000/api-docs`

---

## Authentication

All `/habits` routes require a JWT token.

**How to use:**

1. Register or login to receive a token.
2. Add the token to every request header:

```
Authorization: Bearer <your_token_here>
```

---

##  API Reference

### Base URL: `http://localhost:3000`

---

### Auth Routes

#### `POST /auth/register`

Register a new user.

**Request:**
```json
{
  "name": "Mayank Chauhan",
  "email": "mayank@example.com",
  "password": "strongpassword"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "token": "eyJhbGci...",
    "user": {
      "_id": "664a1b2c...",
      "name": "Mayank Chauhan",
      "email": "mayank@example.com",
      "createdAt": "2024-06-01T10:00:00.000Z"
    }
  }
}
```

---

#### `POST /auth/login`

Authenticate and receive a JWT.

**Request:**
```json
{
  "email": "mayank@example.com",
  "password": "strongpassword"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGci...",
    "user": { ... }
  }
}
```

---

### Habit Routes

> All routes below require: `Authorization: Bearer <token>`

---

#### `POST /habits`

Create a new habit.

**Request:**
```json
{
  "title": "Morning Run",
  "description": "Run 5km every morning",
  "frequency": "daily",
  "tags": ["health", "fitness"],
  "reminderTime": "07:00"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Habit created",
  "data": {
    "_id": "664b2c3d...",
    "userId": "664a1b2c...",
    "title": "Morning Run",
    "description": "Run 5km every morning",
    "frequency": "daily",
    "tags": ["health", "fitness"],
    "reminderTime": "07:00",
    "createdAt": "2024-06-01T10:00:00.000Z"
  }
}
```

**Fields:**
| Field | Required | Type | Notes |
|---|---|---|---|
| `title` | ✅ | string | Max 200 chars |
| `description` | ❌ | string | Max 1000 chars |
| `frequency` | ✅ | `"daily"` \| `"weekly"` | |
| `tags` | ❌ | string[] | For filtering |
| `reminderTime` | ❌ | string | `HH:MM` format |

---

#### `GET /habits`

Get all habits for the authenticated user.

**Query params:**
| Param | Type | Example | Description |
|---|---|---|---|
| `tag` | string | `?tag=health` | Filter by tag |
| `page` | number | `?page=2` | Page number (default 1) |
| `limit` | number | `?limit=5` | Per page (default 10, max 50) |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "habits": [ { ... }, { ... } ],
    "pagination": {
      "total": 12,
      "page": 1,
      "limit": 10,
      "totalPages": 2
    }
  }
}
```

---

#### `GET /habits/:id`

Get a specific habit by ID.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "664b2c3d...",
    "title": "Morning Run",
    ...
  }
}
```

---

#### `PUT /habits/:id`

Update a habit (partial updates supported).

**Request:**
```json
{
  "title": "Evening Run",
  "reminderTime": "18:30"
}
```

---

#### `DELETE /habits/:id`

Delete a habit.

**Response (200):**
```json
{
  "success": true,
  "message": "Habit deleted",
  "data": null
}
```

---

#### `POST /habits/:id/track`

Mark a habit as completed for today.
Only one completion allowed per day per habit.

**Response (201):**
```json
{
  "success": true,
  "message": "Habit marked as completed!",
  "data": {
    "log": {
      "_id": "664c3d4e...",
      "habitId": "664b2c3d...",
      "date": "2024-06-01",
      "completedAt": "2024-06-01T08:32:10.000Z"
    },
    "streak": 7
  }
}
```

---

#### `GET /habits/:id/history`

Get last 7 days of completion history + current streak.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "habit": { "_id": "664b2c3d...", "title": "Morning Run" },
    "history": [
      { "date": "2024-06-01", "completed": true, "log": { ... } },
      { "date": "2024-05-31", "completed": true, "log": { ... } },
      { "date": "2024-05-30", "completed": false, "log": null },
      { "date": "2024-05-29", "completed": true, "log": { ... } },
      { "date": "2024-05-28", "completed": false, "log": null },
      { "date": "2024-05-27", "completed": true, "log": { ... } },
      { "date": "2024-05-26", "completed": true, "log": { ... } }
    ],
    "streak": 2,
    "totalCompletions": 15
  }
}
```

---

##  Schema Design (MongoDB)

### User
```
{
  _id: ObjectId,
  name: String (required),
  email: String (unique, required),
  password: String (hashed, required),
  createdAt: Date,
  updatedAt: Date
}
```

### Habit
```
{
  _id: ObjectId,
  userId: ObjectId -> User,
  title: String (required),
  description: String,
  frequency: "daily" | "weekly",
  tags: [String],
  reminderTime: String (HH:MM),
  createdAt: Date,
  updatedAt: Date
}
```

### TrackingLog
```
{
  _id: ObjectId,
  habitId: ObjectId -> Habit,
  userId: ObjectId -> User,
  date: String (YYYY-MM-DD),  ← unique per habitId+date
  completedAt: Date
}

Index: { habitId: 1, date: 1 } — unique
```

---

##  Rate Limiting

| Endpoint | Limit |
|---|---|
| Auth routes (`/auth/*`) | 10 requests / 15 minutes |
| All other routes | 100 requests / hour / user |

Exceeding limits returns HTTP **429**.

---

##  Error Responses

All errors follow this format:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [ ... ]  // Optional: validation errors
}
```

| Status | Meaning |
|---|---|
| 400 | Bad request / invalid ID |
| 401 | Unauthorized (no/invalid token) |
| 404 | Resource not found |
| 409 | Conflict (duplicate email, already tracked today) |
| 422 | Validation failed |
| 429 | Rate limit exceeded |
| 500 | Internal server error |

---

##  Testing with Postman

Import this collection order:
1. `POST /auth/register` → copy token
2. Set `Authorization: Bearer <token>` header globally
3. `POST /habits` → copy habit `_id`
4. `GET /habits`
5. `POST /habits/:id/track`
6. `GET /habits/:id/history`

---

##  Bonus Features Implemented

-  **Streak calculation** — consecutive days, resets if you miss a day
- **Tags & filtering** — `GET /habits?tag=health`
-  **Reminder time** — stored in `HH:MM` format
-  **Pagination** — `?page=1&limit=10`
-  **Rate limiting** — 100 req/hr globally, 10 auth attempts / 15 min
-  **Full TypeScript** — strict mode
-  **Jest + Supertest tests** — auth & habit coverage
-  **Database seeder** — `npm run seed`
