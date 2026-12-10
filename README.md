# NexusFlow CRM

A full-stack **SaaS Lead Management & Sales Pipeline CRM** built with the **MERN stack** (MongoDB, Express, React, Node.js), Tailwind CSS, and Recharts. Designed for IT agencies and growing sales teams to capture leads, track service categories, manage follow-ups, and monitor conversion analytics.

---

## Key Features

### Public Landing & Authentication
- **SaaS Landing Page (`/`):** Animated hero section with floating CRM pipeline cards, feature grid, 4-step workflow, pricing preview, and interactive FAQ accordion.
- **Email Verification & Password Recovery:** New registrations require email verification via Nodemailer (Gmail SMTP) before sign-in; includes a 15-minute SHA-256 token Forgot/Reset Password flow.
- **Strong Password Enforcement:** Live 5-rule password checklist (8+ chars, uppercase, lowercase, number, special character) with show/hide visibility toggle.
- **1-Click Demo Login:** Instant workspace preview on `/login`.

### Lead Pipeline & Analytics
- **Analytics Dashboard (`/dashboard`):** KPI cards (*Total Leads, Converted Deals, Pending Follow-ups, Conversion Rate*), interactive **Recharts** Bar & Donut charts, and an Upcoming Follow-ups list.
- **Table & Kanban Board Views (`/leads`):** Toggle between Table view and a drag-and-drop Kanban pipeline (`New → Contacted → Qualified → Converted → Lost`).
- **IT Service Categories:** Built-in categories (*Web Development, E-Commerce, Mobile App Development, UI/UX Design, Cloud & DevOps, Digital Marketing, SEO, Social Media, CRM / Software, IT Consulting*) plus a dynamic custom input for `Others`.
- **Follow-up Notes & Reminders:** Slide-out notes drawer per lead, `Due Today` / `Overdue` badges, and a quick `Due` filter.
- **Bulk CSV Import & Export:** Download filtered leads to `.csv` or bulk import leads from a `.csv` file.

### SaaS Billing & Super Admin
- **Plans & Billing (`/billing`):** Client workspaces can switch between `Free`, `Standard`, and `Pro` plans with Monthly or Annual billing cycles.
- **Super Admin Panel (`/admin`):** Role-protected dashboard for platform owners to view all registered clients, lead counts, roles, subscription start/expiry dates, and active status.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Nodemailer

---

## Project Structure

```text
crm/
├── client/                 # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── api/            # Axios instance with JWT interceptor
│   │   ├── components/     # Layout, AuthLayout, KanbanBoard, Modals, Drawers
│   │   ├── constants/      # Shared IT services & password rules
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # Landing, Login, Register, Dashboard, Leads, Pricing, SuperAdmin
│   │   └── utils/          # CSV parser & exporter
│   └── vercel.json         # SPA rewrite rules for Vercel
└── server/                 # Node.js + Express + MongoDB backend
    ├── config/             # MongoDB connection
    ├── controllers/        # Auth, Lead, and Super Admin controllers
    ├── middleware/         # JWT & Super Admin route guards
    ├── models/             # User and Lead Mongoose schemas
    ├── routes/             # REST API routes
    ├── utils/              # Email sender & subscription date helpers
    ├── seed.js             # Sample demo data seeder
    └── server.js           # Express app entry point
```

---

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
npm install
```

Create `server/.env` (see `server/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_gmail_app_password
```

Seed sample data and start the server:
```bash
npm run seed
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
```

Create `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite dev server:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Demo Credentials
- **Email:** `demo@amakcrm.com`
- **Password:** `password123`

---

## Deployment

- **Backend (Render):** Create a Web Service with Root Directory `server`, Build Command `npm install`, Start Command `npm start`, and configure all `server/.env` variables.
- **Frontend (Vercel):** Import the repo with Root Directory `client` (Framework: `Vite`), set `VITE_API_URL` to your Render API URL (`/api`), and deploy. `client/vercel.json` handles client-side routing automatically.
