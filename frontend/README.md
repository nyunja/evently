# Evently Frontend

The frontend for Evently, a modern event discovery and management platform. Built with a focus on premium design, smooth interactions, and type safety.

## 🚀 Technologies

- **Core**: [React 18](https://reactjs.org/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: React Context API
- **Routing**: [React Router Dom v6](https://reactrouter.com/)

## 🛠️ Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 🔌 API Integration

The frontend is configured to proxy `/api` requests to the backend server (default: `http://localhost:5000`). 

- **Proxy configuration**: Found in `vite.config.ts`.
- **Event Context**: Data fetching is handled in `src/context/EventContext.tsx`.

## ✨ Features

- **Discover Events**: Search and filter events by category, price, and date.
- **Event Details**: Deep dive into event descriptions, locations, and timings.
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop views.
- **Premium Aesthetics**: High-end gradients, glassmorphism, and micro-animations.

## 📁 Project Structure

- `src/components`: Reusable UI components (Sidebar, Header, etc.).
- `src/pages`: Main application pages.
- `src/context`: Global state providers for Events and Users.
- `src/assets`: Static assets and global styles.
