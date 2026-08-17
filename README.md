# ServiceSlot

Service center appointment and queue management system for a small laptop/computer repair business.

## Overview

ServiceSlot helps service centers manage appointments, technician schedules, customer check-ins, and daily operational queues — without relying on notebooks, spreadsheets, or informal messaging.

## Problem

Small repair businesses often struggle with:

- Double-booked technician time slots
- Unclear daily schedules
- Walk-ins disrupting scheduled work
- Customers waiting without queue visibility
- No unified view of appointment status

ServiceSlot centralizes scheduling, availability validation, and queue management in one application.

## Features

- **Role-based access** — Customer, Receptionist, Technician, Admin
- **Appointment booking** — Service → device → date → available slots → confirm
- **Conflict prevention** — Backend validates technician availability before booking
- **Technician schedules** — Weekly recurring working hours
- **Queue management** — Check-in, call next, start/complete/skip/recall
- **Walk-in workflow** — Receptionist registers walk-ins and adds to queue
- **Device management** — Customers register laptops/devices for service
- **Operations dashboard** — Today's appointments, queue stats, technician workload

## Tech Stack

| Layer    | Technologies                                      |
| -------- | ------------------------------------------------- |
| Frontend | React, Vite, Tailwind CSS, React Router, Axios    |
| Backend  | Node.js, Express, Mongoose, JWT, bcrypt           |
| Database | MongoDB                                           |

## Architecture

```
React/Vite Frontend  →  Express REST API  →  MongoDB
```

```
serviceslot/
├── backend/src/
│   ├── config/       # Database connection
│   ├── controllers/  # Request handlers
│   ├── middleware/   # Auth, validation, errors
│   ├── models/       # Mongoose schemas
│   ├── routes/       # API routes
│   ├── services/     # Business logic (availability, appointments, queue)
│   ├── seed/         # Demo data
│   └── utils/        # Helpers
├── frontend/src/
│   ├── api/          # Axios client & API methods
│   ├── components/   # Reusable UI components
│   ├── context/      # Auth context
│   ├── hooks/        # Custom hooks
│   ├── layouts/      # App shell
│   └── pages/        # Role-based pages
└── README.md
```

## Setup

### Prerequisites

- Node.js 18+ (LTS recommended)
- MongoDB running locally or MongoDB Atlas connection string

### 1. Clone and install

```bash
cd serviceslot/backend
npm install

cd ../frontend
npm install
```

### 2. Environment variables

**Backend** (`backend/.env`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/serviceslot
JWT_SECRET=your_jwt_secret_change_in_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed demo data

```bash
cd backend
npm run seed
```

### 4. Run development servers

Terminal 1 — Backend:

```bash
cd backend
npm run dev
```

Terminal 2 — Frontend:

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Demo Accounts

All demo accounts use password: **`Demo123!`**

| Role         | Email                      |
| ------------ | -------------------------- |
| Admin        | admin@serviceslot.demo     |
| Receptionist | reception@serviceslot.demo |
| Technician   | ahmed@serviceslot.demo     |
| Technician   | fatima@serviceslot.demo    |
| Customer     | ali@customer.demo          |
| Customer     | maryam@customer.demo       |
| Customer     | usman@customer.demo        |

> Demo credentials are for local development only. Never use in production.

## API Endpoints

| Group          | Base Path            |
| -------------- | -------------------- |
| Auth           | `/api/auth`          |
| Users          | `/api/users`         |
| Customers      | `/api/customers`     |
| Devices        | `/api/devices`       |
| Services       | `/api/services`      |
| Technicians    | `/api/technicians`   |
| Appointments   | `/api/appointments`  |
| Availability   | `/api/availability`  |
| Queue          | `/api/queue`         |

## Business Rules

### Availability

- Slots derived from technician working hours, service duration, and existing appointments
- Service durations must be multiples of 30 minutes
- Cancelled appointments release their slot; completed appointments remain as history

### Conflict Prevention

The backend independently verifies availability before creating appointments. Overlapping bookings return **409 Conflict**:

```
Existing: 14:00 → 15:00
Reject:   14:30 → 15:00  ✗
Allow:    15:00 → 16:00  ✓
```

### Appointment Lifecycle

```
BOOKED → CONFIRMED → ARRIVED → IN_SERVICE → COMPLETED
         ↓ CANCELLED / NO_SHOW
```

Invalid status transitions are rejected by the backend.

### Queue Workflow

```
Check In → WAITING → CALLED → IN_SERVICE → COMPLETED
                              ↓ SKIPPED (recallable)
```

Scheduled appointments must be checked in before entering the queue. Walk-ins are registered by reception and placed in queue with appropriate ordering.

## Screenshots

Add screenshots to a `/docs/screenshots/` folder:

- Customer booking flow
- Receptionist dashboard and queue
- Technician schedule view
- Admin service/technician configuration

## Deployment

Recommended production setup:

```
Vite build (static)  →  Vercel/Netlify
Express API          →  Render/Railway
MongoDB              →  MongoDB Atlas
```

Ensure production environment variables are set for `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `VITE_API_URL`.

## Future Improvements

- Email/SMS appointment reminders
- Multi-location support
- Technician unavailability blocks (single-day overrides)
- Automated tests (Jest/Vitest + Supertest)
- Real-time queue updates via WebSockets

## License

Portfolio / educational project.
