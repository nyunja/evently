# Evently - Modern Event Discovery & Management Platform

Evently is a full-stack web application designed for discovering, booking, and managing events. It features a premium design with smooth interactions and a robust backend built with the PERN stack (PostgreSQL, Express, React, Node.js).

---

## 🚀 Key Features

- **Premium Discovery**: Search and filter events by category, price, and date with a high-end UI.
- **Smart Booking & Reservations**: 
  - **10-minute Ticket Hold**: Interactive seat selection with temporary reservation locks to prevent double-booking.
  - **ACID Transactions**: Strict transaction-level locks (`FOR UPDATE`) protecting concurrent seat purchases.
- **Request Idempotency**: Client-side generated idempotency keys preventing duplicate ticket purchases or double charges on network retries.
- **Real-Time Notification System**: 
  - Dual-channel WebSockets communicating booking confirmations, event approval statuses, and broadcasting new event alerts.
  - Premium slide-in toast notifications and a dynamic dropdown menu with relative time tracking.
- **Input Validation & Security**: Robust schema validation using Zod on all Express routers to capture invalid or malicious inputs early.
- **User Wallet**: Integrated wallet system for seamless ticket purchases.
- **Admin Dashboard**: Comprehensive management interface for event approvals, platform statistics, and user management.

---

## 🛠️ Technology Stack

### Frontend
- **React 18** + **TypeScript**
- **Vite** (Build Tool)
- **Tailwind CSS** (Styling)
- **Lucide React** (Icons)
- **React Context API** (State Management & WebSocket Lifecycle)

### Backend
- **Node.js** + **Express**
- **PostgreSQL** (Database)
- **node-pg-migrate** (Migrations)
- **JWT** (Authentication)
- **Zod** (Request Schema Validation)
- **WS / WebSockets** (Real-Time Communication)

---

## 💻 Local Development

### 1. Database Setup & Migrations
Ensure PostgreSQL is running locally, configure `/backend/.env`, and run migrations:
```bash
# Run migrations up
npm run migrate up --workspace=backend
```

### 2. Start Services
You can run services independently using npm workspaces:

```bash
# Start backend service (Runs on http://localhost:5001)
npm run dev --workspace=backend

# Start frontend development server (Runs on http://localhost:3000)
npm run dev --workspace=frontend
```

---

## 🐳 Docker Deployment

The entire stack is containerized for easy deployment.

### Quick Start
1. Run the application using Docker Compose:
   ```bash
   docker compose build --no-cache && docker compose up
   ```
2. The frontend will be available at `http://localhost:3000`.
3. The backend API will be available at `http://localhost:5001`.

---

## 📁 Project Structure

- `/frontend`: React application with Vite, Contexts, and Tailwind CSS.
- `/backend`: Express API with WebSocket Server, routes, and controllers.
- `/backend/migrations`: Database schema migration scripts.
- `/backend/src/services/notificationService.ts`: Core WebSocket and notification dispatch service.
