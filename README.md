# EventHive — Event & Ticket Booking Platform API

A scalable, modular backend API for managing community events, ticket reservations with transactional seat-count inventory, and role-based event organization built with **Node.js**, **Express 5**, **TypeScript (strict mode)**, and **PostgreSQL** (`pg` Pool with parameterized raw SQL).

## Links

- **GitHub Repository:** https://github.com/Iqbalhossen07/eventhive
- **Live Deployment URL:** https://eventhive-boph.onrender.com
- **Technical Interview Video:** https://drive.google.com/drive/folders/1Uk7hL-B1EgKFnOvaWSoFk9LAE991OF97?usp=sharing

---

## Technology Stack

- **Runtime:** Node.js (LTS 24.x)
- **Framework:** Express 5.x
- **Language:** TypeScript (`strict: true`, `noImplicitAny: true`)
- **Database:** PostgreSQL using native `pg` (`Pool`) — raw parameterized SQL queries (`$1, $2`)
- **Authentication & Security:** `jsonwebtoken` (JWT) & `bcrypt` (password hashing)
- **Validation:** `zod` via centralized request validation middleware
- **Architecture:** Feature-based modular layered architecture (`route → controller → service → repository`)

---

## Project Structure

```text
├── README.md
├── .env.example
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── types/
    │   └── express.d.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── db/
    │   ├── initDb.ts
    │   └── schema.sql
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── utils/
    │   └── AppError.ts
    └── modules/
        ├── auth/
        ├── event/
        └── booking/
```

---

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/Iqbalhossen07/eventhive.git
cd eventhive
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your PostgreSQL connection string and JWT secret:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:your_password@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 4. Initialize Database Schema
The server automatically initializes tables and constraints on startup, or you can run it manually:
```bash
npm run db:init
```

### 5. Run the Application
```bash
# Development (watch mode)
npm run dev

# Production build & start
npm run build
npm start
```

---

## API Endpoints Documentation

Base URL: `/api/v1`

Protected routes accept either `Authorization: Bearer <JWT_TOKEN>` or `Authorization: <JWT_TOKEN>`.

### Authentication Module

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public | Register a new user (`attendee` default or `organizer`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and receive JWT token |

### Events Module

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/events` | Organizer | Create a new event (`available_seats` initialized to `total_seats`) |
| `GET` | `/api/v1/events` | Public | List all events (newest first) or filter via `?search=<keyword>` |
| `GET` | `/api/v1/events/:id` | Public | Get single event details including nested `organizer` info |
| `PATCH` | `/api/v1/events/:id` | Organizer (Owner) | Partially update event fields with automatic seat recalculation |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | Delete event if no `confirmed` bookings exist (cascades `cancelled`) |

### Bookings Module

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/bookings` | Authenticated | Book tickets transactionally (rejects own events, past events, or insufficient seats) |
| `GET` | `/api/v1/bookings` | Authenticated | View authenticated user's booking history (newest first) |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Booking Owner | Cancel a confirmed booking before event start and restore available seats |
