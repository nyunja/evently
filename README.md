# Evently - Modern Event Discovery & Management Platform

Evently is a full-stack web application designed for discovering, booking, and managing events. It features a premium design with smooth interactions and a robust backend built with the PERN stack (PostgreSQL, Express, React, Node.js).

## 🚀 Key Features

- **Premium Discovery**: Search and filter events by category, price, and date with a high-end UI.
- **Smart Booking**: Interactive seat selection, event extras (food, beverages), and instant booking confirmations.
- **User Wallet**: Integrated wallet system for seamless ticket purchases.
- **Admin Dashboard**: Comprehensive management interface for event approvals, platform statistics, and user management.
- **Profile Management**: Personalized user experience with favorites, booking history, and notification preferences.

## 🛠️ Technology Stack

### Frontend
- **React 18** + **TypeScript**
- **Vite** (Build Tool)
- **Tailwind CSS** (Styling)
- **Lucide React** (Icons)
- **React Context API** (State Management)

### Backend
- **Node.js** + **Express**
- **PostgreSQL** (Database)
- **node-pg-migrate** (Migrations)
- **JWT** (Authentication)
- **Bcryptjs** (Security)

## 🐳 Docker Deployment

The entire stack is containerized for easy deployment and development.

### Quick Start

1. Clone the repository.
2. Run the application using Docker Compose:
   ```bash
   docker compose build --no-cache && docker compose up
   ```
3. The frontend will be available at `http://localhost:3000`.
4. The backend API will be available at `http://localhost:5000`.

## 📁 Project Structure

- `/frontend`: React application with Vite and Tailwind.
- `/backend`: Express API with PostgreSQL integration.
- `/backend/migrations`: Database schema definitions.
- `/backend/src/seeds`: Initial data for development.

## 🤝 Contributing

This project was built with a focus on high-quality code and design. Please ensure any contributions maintain the established aesthetic and type-safety standards.
