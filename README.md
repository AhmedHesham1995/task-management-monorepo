# Space-Ops TaskBoard (Task Management Application)

A premium, production-minded team task management dashboard. Designed with deep-space cyber aesthetics (glassmorphism, vibrant neon gradients), it showcases professional engineering standards for full-stack Node.js (TypeScript) + React (TypeScript) developments.

---

## 🚀 Key Features

- **Double-Role Security Model**:
  - **Admin**: Create projects, edit metadata, and assign/remove project members.
  - **Member**: Access only assigned projects and fully manage tasks within them (create, edit, delete, and progress tasks).
- **Interactive Kanban Board**: Fully responsive task flow dashboard with visual column cards (`To Do` ➔ `In Progress` ➔ `Done`), quick status buttons, priority-coded tags, and due dates.
- **Advanced Task Filters**: Filter tasks dynamically by status, priority level, assignee, or text search query.
- **Enterprise-Grade Auth**: JWT-based session security storing access and refresh tokens inside **HttpOnly Cookies**. Implements **Refresh Token Rotation with Token Reuse Detection** to secure sessions against token theft.
- **Centralized Error Boundary**: Operational custom `AppError` class integrated with standard Express error middlewares that catch Joi validation errors and Mongoose DB constraint issues.
- **Data Sanitization**: Defensive layers using `helmet`, `express-mongo-sanitize`, and strict Joi schemas that strip unknown payload keys.
- **API Documentation**: Interactive OpenAPI / Swagger UI playground dynamically compiled from routes.

---

## 🛠️ Tech Stack

### Backend
- **Node.js & Express** with **TypeScript**
- **MongoDB** with **Mongoose** Object Modeling
- **Joi** for declarative request validation
- **Bcrypt.js** for secure password hashing
- **Swagger UI Express** for OpenAPI spec documentation
- **Jest & Supertest** for isolated integration tests

### Frontend
- **React 19** with **Vite** & **TypeScript**
- **TanStack Query (React Query)** for remote state caching, request sync, and mutation invalidation
- **React Router DOM** for protected route navigation
- **Axios** with response interceptors that handle token-refreshing and invalidation
- **Lucide React** for premium interface icons
- **Vanilla CSS** with modern design tokens (sleek dark colors, radial gradients, glassmorphism, responsive grid columns)

---

## ⚙️ Environment Variables

### Backend (`/backend/.env`)
Create a `.env` file inside the `backend` directory. Example:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskboard
JWT_SECRET=production_secret_key_change_me_in_prod_12345
JWT_REFRESH_SECRET=production_refresh_secret_key_change_me_in_prod_12345
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`/frontend/.env`)
Create a `.env` file inside the `frontend` directory. Example:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 📦 Setting Up and Running

You can spin up the application either using **Docker Compose** (recommended, zero-install) or running it **Locally** (manual).

### Option A: Run via Docker Compose (Recommended)

Make sure you have Docker and Docker Compose installed.

1. In the root directory, run the command:
   ```bash
   docker-compose up --build
   ```
2. Once the services start:
   - **Frontend Dashboard**: Access at [http://localhost](http://localhost) (mapped on Port 80)
   - **Backend API Server**: Runs on [http://localhost:5000](http://localhost:5000)
   - **OpenAPI Swagger Docs**: Play with API endpoints at [http://localhost:5000/api-docs](http://localhost:5000/api-docs)

*Note: The containers automatically link up, utilizing the built-in Mongo database.*

---

### Option B: Run Locally (Manual)

#### 1. Pre-requisites
- **Node.js** (v18+)
- **MongoDB** running locally on default port `27017`

#### 2. Run Backend
1. Go to the `backend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the database with sample projects and users:
   ```bash
   npm run seed
   ```
4. Start the backend in development mode:
   ```bash
   npm run dev
   ```
   *The server starts on port `5000` with Swagger docs at `http://localhost:5000/api-docs`.*

#### 3. Run Frontend
1. Go to the `frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
   *Vite starts the frontend on [http://localhost:5173](http://localhost:5173).*

---

## 🔑 Test Credentials

The database seeding command (`npm run seed`) pre-configures the following test accounts (all passwords are `password123`):

| Name | Email | Role | Access Scope |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@taskboard.com` | `admin` | Full control over Projects & Members (Add/Remove members) |
| **John Member** | `member1@taskboard.com` | `member` | Manage tasks inside assigned projects |
| **Jane Member** | `member2@taskboard.com` | `member` | Manage tasks inside assigned projects |

---

## 🧪 Automated Tests

The backend includes a comprehensive integration test suite built with **Jest** and **Supertest**. It tests:
1. User registration validation.
2. Invalid input error codes (Joi checks).
3. Access token cookie settings.
4. Route protection guards (401 blocking).
5. Project creation.
6. Multi-role member restrictions (e.g. member cannot access private admin projects).

To execute tests:
1. Ensure your local MongoDB is running (tests connect to `mongodb://127.0.0.1:27017/taskboard_test`).
2. Run from the backend directory:
   ```bash
   npm run test
   ```

---

## 📐 Architecture & Clean Code Rationale

### Layered Architecture (SOC)
The codebase strictly decouples responsibilities:
- **Routes**: Catch requests, apply rate limiting, secure authorization, run Joi validation, and map to controllers.
- **Controllers**: Handle Express request-response life-cycle and coordinate service calls.
- **Services**: Execute database operations, transaction handling, and enforce business rules (e.g. "Assignee must be a member of the project").
- **Models**: Defines strict schemas, data normalization (lowercase emails), password pre-save hashing, and custom mongoose helper methods.

### State & Fetch Synchronization
Rather than polluting local component state or using legacy global contexts, the React app uses **TanStack Query (React Query)**. It automatically caches user/task fetches, handles loading/success/error/empty templates, and propagates mutation updates to the cache instantly.
Axios intercepts `401 Unauthorized` requests and refreshes the cookies in the background via token rotation, providing a seamless user experience.
