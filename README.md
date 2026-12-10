# NexusFlow CRM

A full-stack Customer Relationship Management (CRM) web application built with React, Vite, Tailwind CSS, Express, and MongoDB.

## Tech Stack

- **Frontend (`client/`)**: React 19, Vite, Tailwind CSS v4, React Router, Axios, Recharts, Lucide React
- **Backend (`server/`)**: Node.js, Express 5, Mongoose (MongoDB), JWT authentication, bcryptjs, Nodemailer

## Features

- **Authentication & Security**: Registration, login, email verification, and forgot/reset password flows via JWT and Nodemailer
- **Dashboard**: Analytics and visual charts powered by Recharts
- **Leads Management**: Lead creation/editing modal, Kanban board view, notes drawer, and CSV export
- **Billing & Plans**: Pricing/billing management page
- **Super Admin**: Dedicated admin panel (`/admin`)

## Project Structure

```text
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # Axios client configuration
│   │   ├── components/     # Layout, KanbanBoard, LeadModal, LeadNotesDrawer, AuthLayout, etc.
│   │   ├── constants/      # Password rules and services constants
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # Landing, Login, Register, Dashboard, Leads, Pricing, SuperAdmin, etc.
│   │   └── utils/          # CSV utilities
│   └── package.json
└── server/                 # Express + MongoDB backend
    ├── config/             # Database connection (db.js)
    ├── controllers/        # Auth, Lead, and Admin controllers
    ├── middleware/         # Auth middleware
    ├── models/             # User and Lead Mongoose models
    ├── routes/             # /api/auth, /api/leads, /api/admin
    ├── utils/              # Plan dates and email verification utilities
    ├── seed.js             # Database seed script
    └── server.js           # Express app entry point
```

## Getting Started

### Prerequisites

- Node.js
- MongoDB database (local or MongoDB Atlas)

### 1. Server Setup

```bash
cd server
npm install
```

Create a `.env` file in `server/` based on `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/mini-crm
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_gmail_app_password
```

Run the backend server:

```bash
npm run dev
```

Optional seed script:

```bash
npm run seed
```

### 2. Client Setup

```bash
cd client
npm install
npm run dev
```

## API Endpoints

- `GET /api/health` — Health check
- `/api/auth` — Authentication, email verification, and password reset
- `/api/leads` — Lead management
- `/api/admin` — Admin management
