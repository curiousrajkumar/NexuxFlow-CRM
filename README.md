# NexuxFlow CRM - SaaS Lead & Pipeline Management

<div align="center">

![NexuxFlow CRM](https://img.shields.io/badge/NexuxFlow-CRM_Platform-4F46E5?style=for-the-badge)

**A modern, full-stack SaaS CRM platform for IT agencies and growing sales teams**

[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

[Features](#-key-features) • [Tech Stack](#-tech-stack) • [Database Schema](#-database-schema) • [API Docs](#-api-documentation) • [Installation](#-installation--setup) • [Deployment](#-deployment)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Database Schema](#-database-schema)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Deployment](#-deployment)
- [License](#-license)

---

## 🎯 Overview

**NexuxFlow CRM** is a full-stack SaaS Customer Relationship Management application built with the MERN stack. It helps agencies and sales teams capture client leads, categorize IT service requests, track deals across an interactive Kanban pipeline, manage follow-up reminders, and monitor conversion metrics—with role-based Super Admin oversight.

### Why NexuxFlow CRM?

- ✅ **Agency-Ready Categories**: Built-in IT & Digital service categories plus dynamic custom service input (`Others`)
- ✅ **Visual Pipeline**: Toggle effortlessly between Table view and drag-and-drop Kanban board
- ✅ **Production Auth Flow**: Email verification (Gmail SMTP), password recovery, and 5-rule strong password validation
- ✅ **Multi-Tier SaaS & Super Admin**: Client subscription plans (`Free`, `Standard`, `Pro`) and a dedicated Super Admin console
- ✅ **Instant Data Portability**: Bulk CSV import and one-click CSV export

---

## ✨ Key Features

### 🌐 SaaS Landing & Authentication
- Modern animated landing page (`/`) with floating CRM cards, pricing preview, and FAQ accordion
- JWT authentication (`bcryptjs` password hashing + `Bearer` token middleware)
- **Email Verification**: New sign-ups receive a verification link via Nodemailer (Gmail SMTP) before login
- **Password Recovery**: 15-minute SHA-256 hashed token reset flow (`/forgot-password` & `/reset-password/:token`)
- **Password UX**: Live 5-rule strength checklist and show/hide password toggle
- **1-Click Demo Login**: Instant workspace preview on `/login`

### 📋 Lead & Pipeline Management
- **Dual Views**: Switch between **Table View** and drag-and-drop **Kanban Board** (`New → Contacted → Qualified → Converted → Lost`)
- **Search & Multi-Filter**: Filter by name/email/phone/company, Status, Source, Service Category, and `Due` follow-ups
- **IT Service Categories**: `Web Development`, `E-Commerce`, `Mobile App Development`, `UI/UX Design`, `Cloud & DevOps`, `Digital Marketing`, `SEO`, `Social Media`, `CRM / Software`, `IT Consulting`, and `Others` (with custom input)
- **Follow-up Notes Drawer**: Add timestamped call/meeting notes and track `Due Today` / `Overdue` badges
- **CSV Import & Export**: Upload `.csv` lead sheets in bulk or export filtered leads for Excel/Google Sheets

### 📊 Analytics Dashboard
- KPI summary cards (*Total Leads, Converted Deals, Pending Follow-ups, Conversion Rate*)
- Interactive **Recharts** Bar Chart (*Pipeline by Status*) and Donut Chart (*Leads by Source*)
- Upcoming Follow-ups schedule right on the dashboard

### 👑 SaaS Billing & Super Admin Panel
- **Plans & Billing (`/billing`)**: Monthly & Annual (20% off) toggle across `Free`, `Standard`, and `Pro` tiers
- **Super Admin Panel (`/admin`)**: Restricted to `superadmin` role—view platform stats, client lead counts, roles, subscription start/expiry dates, and active status

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide Icons |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Token (JWT), bcryptjs, Nodemailer |
| **Database** | MongoDB Atlas |
| **Hosting** | Vercel (Frontend), Render (Backend) |

---

## 🗄 Database Schema

### `User` Collection
- `name`, `email` (unique), `password` (bcrypt hashed)
- `role`: `'superadmin' | 'admin' | 'agent' | 'client'` (default `'client'`)
- `plan`: `'Free' | 'Standard' | 'Pro'`, `billingCycle`: `'monthly' | 'annual'`, `planStartDate`, `planEndDate`
- `isVerified`, `verificationToken`, `resetPasswordToken`, `resetPasswordExpire`

### `Lead` Collection
- `name`, `email`, `phone`, `company`
- `service` (11 IT service categories), `customService` (when `service === 'Others'`)
- `source`: `'Website' | 'Social Media' | 'Referral' | 'Cold Call'`
- `status`: `'New' | 'Contacted' | 'Qualified' | 'Converted' | 'Lost'`
- `nextFollowUpDate`, `notes` (`[{ text, createdBy, createdAt }]`), `createdBy` (ref `User`)

---

## 📡 API Documentation

| Group | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Register account & send verification email |
| **Auth** | `GET /api/auth/verify-email/:token` | Verify user email address |
| **Auth** | `POST /api/auth/login` | Authenticate user & return JWT |
| **Auth** | `GET /api/auth/me` | Get current user profile |
| **Auth** | `PUT /api/auth/plan` | Update subscription plan & dates |
| **Auth** | `POST /api/auth/forgot-password` | Send 15-min password reset link |
| **Auth** | `POST /api/auth/reset-password/:token` | Reset password with valid token |
| **Leads** | `GET /api/leads` | List leads (`?search=&status=&source=&service=`) |
| **Leads** | `GET /api/leads/stats` | Dashboard KPIs & chart aggregations |
| **Leads** | `POST /api/leads` | Create a new lead |
| **Leads** | `POST /api/leads/import` | Bulk import leads from CSV |
| **Leads** | `PUT /api/leads/:id` | Update lead details or pipeline stage |
| **Leads** | `POST /api/leads/:id/notes` | Add follow-up note to a lead |
| **Leads** | `DELETE /api/leads/:id` | Delete a lead |
| **Admin** | `GET /api/admin/overview` | Platform stats & client list (`superadmin` only) |
| **Admin** | `PUT /api/admin/users/:id` | Update client role or plan (`superadmin` only) |

---

## 📁 Project Structure

```text
crm/
├── client/
│   ├── src/
│   │   ├── api/            # Axios client with JWT interceptor
│   │   ├── components/     # AuthLayout, Layout, KanbanBoard, LeadModal, LeadNotesDrawer, PasswordInput
│   │   ├── constants/      # Shared IT services & password strength rules
│   │   ├── context/        # AuthContext
│   │   ├── pages/          # Landing, Login, Register, VerifyEmail, Forgot/ResetPassword, Dashboard, Leads, Pricing, SuperAdmin
│   │   └── utils/          # CSV parser & exporter
│   └── vercel.json         # SPA rewrite rules
└── server/
    ├── config/             # MongoDB connection
    ├── controllers/        # Auth, Lead, and Admin controllers
    ├── middleware/         # JWT & Super Admin guards
    ├── models/             # User & Lead schemas
    ├── routes/             # Express routers
    ├── utils/              # Nodemailer emailer & plan date helper
    ├── seed.js             # Demo user & sample leads seeder
    └── server.js           # Express app entry point
```

---

## 🚀 Installation & Setup

### 1. Clone & Install Backend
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

Seed sample data and run the backend:
```bash
npm run seed
npm run dev
```

### 2. Install & Run Frontend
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

### Demo Credentials
- **Email:** `demo@amakcrm.com`
- **Password:** `password123`

---

## ☁️ Deployment

1. **Backend (Render):** Create a Web Service with Root Directory `server`, Build Command `npm install`, Start Command `npm start`, and add all `server/.env` environment variables.
2. **Frontend (Vercel):** Import the repository with Root Directory `client` (`Vite`), set `VITE_API_URL` to your Render URL + `/api`, and deploy (`client/vercel.json` handles SPA routing).
3. Update `CLIENT_URL` on Render to your live Vercel URL so CORS and email links point to production.

---

## 📄 License

This project is licensed under the **ISC License**.

---

<div align="center">

**NexuxFlow CRM**

⭐ Star this repo if you find it helpful!

</div>
