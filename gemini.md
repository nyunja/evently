# Evently - Project Overview & Status

Evently is a full-stack event booking and management platform using a modern PERN stack (PostgreSQL, Express, React, Node.js).

## Tech Stack
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router v6, Axios, Lucide React
- **Backend**: Node.js, Express, PostgreSQL (with node-pg-migrate), TypeScript, Zod, JWT Auth

## Pages & UI Features
- **Landing Page** (`/`): Introduction and call to actions.
- **Events Page** (`/events`): Browse and search events.
- **Event Detail Page** (`/events/:id`): View specific event details.
- **Checkout Page** (`/checkout/:eventId`): Secure booking and checkout flow (Protected).
- **Profile Page** (`/profile`): User dashboard, booking history, and favorite events (Protected).
- **Admin Dashboard** (`/admin`): Manage events, users, and system settings (Admin Only).
- **Authentication Pages** (`/login`, `/register`): User login and registration.

## Feature Alignment Matrix (Frontend vs Backend)

| Feature | Frontend UI | Backend API | Status |
| :--- | :--- | :--- | :--- |
| **Authentication** | Login & Register pages, Protected Routes | `authRoutes.ts`, `authController.ts` | ✅ Complete |
| **User Management** | Profile page | `userRoutes.ts`, `userController.ts` | ✅ Complete |
| **Event Browsing** | Events Page, Landing Page | `eventRoutes.ts`, `eventController.ts` | ✅ Complete |
| **Event Details** | Event Detail Page | `eventRoutes.ts`, `eventController.ts` | ✅ Complete |
| **Bookings & Checkout** | Checkout Page, Profile History | `bookingRoutes.ts`, `bookingController.ts` | ✅ Complete |
| **Favorites/Wishlist** | Profile Page (Saved Events) | `favoriteRoutes.ts`, `favoriteController.ts` | ✅ Complete |
| **Admin Controls** | Admin Dashboard Page | `adminRoutes.ts`, `adminController.ts` | ✅ Complete |

## Project Structure
- `frontend/`: React + Vite client.
- `backend/`: Express + Node.js server.
- `.env` configurations are managed at the backend root.

## 🚀 Competitive Roadmap & Future Features

To elevate Evently from a basic booking platform to a highly competitive, market-ready product, consider implementing the following features:

### 1. Advanced Ticketing & Revenue
- **Tiered & Dynamic Pricing:** Early-bird, VIP, and general admission tickets, plus group discounts.
- **Waitlists:** Automatically capture interest for sold-out events and notify users when spots open up.
- **Promo Codes & Affiliates:** Discount codes for organizers to run marketing campaigns.

### 2. Event Discovery & Personalization
- **Interactive Map View:** Integrate Mapbox or Google Maps so users can discover events spatially. 
- **Recommendation Engine:** Use past bookings and favorites to suggest similar upcoming events.
- **Calendar Integrations:** Allow one-click "Add to Google Calendar" or Apple Calendar (.ics exports).

### 3. Organizer & Event Management Tools
- **QR Code Check-In System:** ✅ Backend & Manual Check-in UI implemented. (Pending: Integrated camera-based scanner).
- **Advanced Analytics Dashboard:** ✅ Real-time Sales & Revenue tracking with 7-day visualization implemented. (Pending: Demographics, page views, and conversion rates).
- **Stripe Connect Integration:** Enable automated payouts and split payments for multiple event organizers.

### 4. Social & Community Engagement
- **Organizer Profiles & Following:** Let users follow their favorite organizers and get notified of new events.
- **Event Reviews & Ratings:** Post-event feedback loops to build trust and social proof.
- **In-App Messaging/Q&A:** A space on the event page for attendees to ask organizers questions before booking.

### 5. Technical & UX Enhancements
- **Live Seat/Ticket Tracking:** Use WebSockets to show real-time ticket availability and prevent race conditions during high-demand checkouts.
- **Push & Email Notifications:** Automated reminders 24 hours before the event, or alerts for price drops.
- **PWA (Progressive Web App):** Allow users to "install" the web app on their phone for offline access to their tickets.
