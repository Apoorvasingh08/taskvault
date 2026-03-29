# 🔐 TaskVault

A secure, scalable REST API with JWT Authentication, Role-Based Access Control (RBAC), and a React frontend.

Built as part of a Backend Developer Internship assignment.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express.js |
| Database | PostgreSQL + Sequelize ORM |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
| API Docs | Swagger (OpenAPI 3.0) |
| Frontend | React.js, React Router v6, Axios |

---

## Project Structure

```
taskvault/
├── backend/
│   ├── src/
│   │   ├── config/         # DB connection, seed script
│   │   ├── controllers/    # auth.controller.js, task.controller.js
│   │   ├── middleware/      # auth.middleware.js, role.middleware.js
│   │   ├── models/         # user.model.js, task.model.js
│   │   ├── routes/v1/      # auth.routes.js, task.routes.js
│   │   ├── validators/     # Input validation schemas
│   │   ├── utils/          # Standardized response helpers
│   │   ├── app.js          # Express setup, routes, middleware
│   │   └── server.js       # Entry point
│   └── swagger.js          # Swagger config
├── frontend/
│   └── src/
│       ├── api/            # Axios instance with JWT interceptor
│       ├── context/        # AuthContext (global auth state)
│       ├── components/     # Navbar, ProtectedRoute
│       └── pages/          # Login, Register, Dashboard
└── README.md
```

---

## Setup & Run

### Prerequisites
- Node.js v18+
- PostgreSQL running locally

### Backend

```bash
cd backend

# 1. Install dependencies
npm install

# 2. Create your .env file
cp .env.example .env
# Edit .env — set your DATABASE_URL and JWT_SECRET

# 3. Start the server (creates tables automatically)
npm run dev

# 4. (Optional) Seed admin user
npm run seed
```

Server runs at: `http://localhost:5000`
Swagger docs at: `http://localhost:5000/api-docs`

### Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## API Endpoints

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/v1/auth/register | No | Create new account |
| POST | /api/v1/auth/login | No | Login, get JWT token |
| GET | /api/v1/auth/me | Yes | Get current user info |

### Tasks

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | /api/v1/tasks | Yes | user/admin | Get tasks (own or all) |
| GET | /api/v1/tasks/:id | Yes | user/admin | Get single task |
| POST | /api/v1/tasks | Yes | user/admin | Create task |
| PUT | /api/v1/tasks/:id | Yes | user/admin | Update task |
| DELETE | /api/v1/tasks/:id | Yes | admin only | Delete task |

---

## Default Test Accounts

After running `npm run seed`:

| Email | Password | Role |
|-------|----------|------|
| admin@taskvault.com | admin123 | admin |

Register any new user via `/register` — they get the `user` role by default.

---

## Security Features

- Passwords hashed with bcryptjs (cost factor 12)
- JWT tokens expire after 7 days
- Rate limiting: 100 req/15min globally, 10 req/15min on auth routes
- Input sanitization via express-validator
- Role-based access (users can only touch their own tasks; only admins can delete)
- CORS restricted to frontend origin

---

## Scalability Note

**Horizontal scaling** — JWT is stateless, so multiple API server instances can run behind a load balancer (Nginx/AWS ALB) without sticky sessions or shared session storage.

**Caching** — Redis can cache frequently accessed task lists, reducing DB load. Also useful for rate-limiting counters per user.

**Database** — PostgreSQL supports read replicas for scale-out reads. Indexes on `userId` and `status` columns keep queries fast at scale.

**Microservices path** — The auth service and task service are already separated by route prefix (`/auth`, `/tasks`). They can be split into independent deployable services communicating over REST or a message queue (RabbitMQ/Kafka) when load increases.

**Docker** — Add a `docker-compose.yml` with Node + PostgreSQL containers for one-command local setup and easy deployment to any cloud provider.
