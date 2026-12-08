# Sevora (सेवोरा) — Hyperlocal Services, Personal Drivers & Community Work Marketplace

<div align="center">

![MERN Stack](https://img.shields.io/badge/Stack-MERN-339933.svg)
![React](https://img.shields.io/badge/Frontend-React_18_%2B_Vite-61dafb.svg)
![Node.js](https://img.shields.io/badge/Backend-Node.js_%2B_Express_4-339933.svg)
![MongoDB](https://img.shields.io/badge/Database-MongoDB_%2B_Mongoose-47a248.svg)
![Multer](https://img.shields.io/badge/Uploads-Multer_%2B_Magic--Byte_Check-ef438b.svg)
![JWT](https://img.shields.io/badge/Auth-JWT_Bearer_%2B_Cookie-1f2937.svg)

**A full-stack MERN undergraduate capstone project for neighborhood services, on-demand personal car drivers, and local hiring across Punjab, Chandigarh, and Haryana.**

</div>

---

## Introduction

**Sevora** connects households with nearby service professionals and personal drivers while giving local employers a lightweight workspace to post neighborhood jobs and review applicants. Built with a blush-pink visual system (`#ef438b`, `#fff0f6`), smooth motion transitions, and an interactive regional corridor map covering 18 northern cities, Sevora brings booking, worker onboarding, custom service requests, hiring, safety reporting, and admin verification together in a single application.

---

## Problem Statement

Finding trusted everyday help—such as electricians, plumbers, cooks, cleaners, babysitters, or personal car drivers—in smaller regional cities often relies on scattered word-of-mouth contacts with unclear pricing, no booking status tracking, and no centralized way to inspect driver credentials. At the same time, local small businesses and skilled workers lack an integrated portal where professionals can both accept service bookings and apply for neighborhood jobs without juggling separate platforms. Sevora addresses this gap with structured booking workflows, role-based workspaces, and an auditable verification pipeline for drivers and businesses.

---

## Key Features

- **Service Catalogue & Instant Booking:** 15 seeded service categories spanning Household Help, Home Cleaning, Babysitting & Childcare, Home Cooking, Plumbing, Electrical, Appliance Repair, Carpentry, Painting, and Personal Drivers (One-Way, Round-Trip, and Hourly).
- **Interactive Connected-Lines City Network Map:** Explore service coverage across 18 cities across Punjab, Chandigarh, and Haryana (`CityNetworkMap.jsx`) with city selection, corridor route lines, neighboring city chips, and direct service filtering.
- **Role-Gated Workspaces:** Dedicated UI workspaces tailored for **Customer**, **Driver**, **Service Professional**, **Employer / Recruiter**, and **Admin** accounts.
- **Driver Licence Upload & Admin Verification Pipeline:** Private disk storage (`backend/private_uploads/driver_licenses/`) using Multer, binary magic-byte inspection (`%PDF`, JPEG, PNG), owner/admin-only authenticated file streaming, pending status tracking, and admin approval/rejection with reviewer notes.
- **Profile Photos with Magic-Byte Validation:** Avatar uploads stored under `backend/uploads/avatars/` verified by magic bytes (`JPG`, `PNG`, `WEBP`) with graceful initial-letter fallbacks if upload folders start empty.
- **Community Service Requests:** Customers can post custom help or trip requests into an open neighborhood feed where matching professionals or drivers can accept and complete them.
- **Local Hiring Portal:** Employers register businesses, publish vacancies, and manage candidate applications (`submitted` -> `shortlisted` / `selected` / `rejected` / `withdrawn`).
- **Reviews, Safety Reports & Admin Moderation:** Completed bookings support 1–5 star customer reviews, issue/safety reporting, user activation controls, job moderation, and driver/business verification.

---

## User Roles

| Role | Capabilities |
| :--- | :--- |
| **Customer** (`customer`) | Browse services by city, book home professionals or personal drivers, post custom service requests, view matched provider contact details, apply to local jobs, submit booking reviews, and file safety reports. |
| **Personal Driver** (`driver`) | Upload a driving licence (`PDF`/`JPG`/`PNG`), view verification status and reviewer notes, toggle availability once a licence is on file, accept trip bookings/requests, and advance trip states (`accepted` -> `driver_arrived` -> `trip_started` -> `completed`). |
| **Service Professional** (`provider`) | Configure service categories (including Plumbing, Electrical, Cleaning, Cooking, Babysitting, Maid Service), service areas, and hourly pricing; manage incoming bookings and open service requests; apply to local jobs. |
| **Employer** (`employer`) | Register business profiles, post and close job openings, review applicants, advance hiring statuses, and manage employer bookings. |
| **Admin** (`admin`) | Access `/api/admin/overview`, inspect uploaded driver licences securely, approve or reject providers and businesses with notes, toggle user active status, moderate open jobs, and resolve submitted reports. |

---

## Technology Stack

- **Frontend:** React 18, Vite 5, React Router DOM 7, Tailwind CSS 3, Framer Motion 11, Lucide React
- **Backend:** Node.js, Express 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Multer 2, `cors`, `dotenv`
- **Database:** MongoDB (local instance or MongoDB Atlas)

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client["Frontend (React 18 + Vite)"]
        LP["Landing Page, Service Catalogue & City Network Map"]
        AUTH["Auth Modal (Login / Signup / Role Setup)"]
        DASH["RoleDashboard (Customer / Driver / Pro / Employer / Admin)"]
        PROF["ProfilePage & Private Licence Preview"]
    end

    subgraph Server["Backend API (Node.js + Express)"]
        API["REST Endpoints (/api/*)"]
        JWT["JWT Auth & Role Middleware (authMiddleware.js)"]
        MUL["Multer Upload & Magic-Byte Checks"]
        CTRL["Domain Controllers & State Transition Rules"]
    end

    subgraph Storage["Database & File Storage"]
        DB[("MongoDB (10 Mongoose Collections)")]
        PUB["Public Avatars (backend/uploads/avatars)"]
        PRIV["Private Licences (backend/private_uploads/driver_licenses)"]
    end

    LP -->|"HTTP REST JSON"| API
    AUTH -->|"JWT Token + Cookie"| API
    DASH -->|"Bearer / Cookie Auth"| JWT
    PROF -->|"Multipart Uploads"| MUL
    JWT --> CTRL
    API --> CTRL
    CTRL -->|"Mongoose ODM"| DB
    MUL -->|"UUID JPG/PNG/WEBP"| PUB
    MUL -->|"UUID PDF/JPG/PNG"| PRIV
    CTRL -->|"Authorized Stream"| PRIV
```

---

## Database Overview

Ten Mongoose models live in `backend/src/models/`:

| Model | Collection | Purpose |
| :--- | :--- | :--- |
| `User` | `users` | Account credentials, roles (`customer`, `provider`, `driver`, `employer`, `admin`), city, phone, avatar, active state |
| `ServiceProvider` | `serviceproviders` | Worker type (`home_service` / `driver`), categories, skills, areas, pricing, verification status/note, private licence metadata |
| `Service` | `services` | Seeded service catalogue (`Household Help`, `Cleaning`, `Babysitting`, `Cooking`, `Plumbing`, `Electrical`, `Driver`, etc.) |
| `Booking` | `bookings` | Scheduled home-service and driver appointments, trip details, quoted price, and workflow status |
| `ServiceRequest` | `servicerequests` | Open neighborhood requests posted by customers and claimed by workers |
| `Business` | `businesses` | Employer business entities with verification status |
| `Job` | `jobs` | Job vacancies posted by verified/registered businesses |
| `Application` | `applications` | Job applications tracking `submitted`, `shortlisted`, `selected`, `rejected`, and `withdrawn` states |
| `Review` | `reviews` | 1–5 star ratings and feedback tied to completed bookings |
| `Report` | `reports` | User-submitted safety or service issue reports tracked by admins (`open`, `in_review`, `resolved`, `dismissed`) |

---

## Repository Structure

```text
sevora/
├── backend/
│   ├── private_uploads/driver_licenses/ # Local driver licence storage (.gitkeep tracked; uploads ignored)
│   ├── uploads/avatars/                 # Local avatar storage (.gitkeep tracked; uploads ignored)
│   ├── scripts/
│   │   ├── seedServices.js              # Seeds the 15 service catalogue categories
│   │   ├── seedMarketplace.js           # Seeds regional providers, jobs & demo records
│   │   └── addMaidService.js            # Upserts Maid & Daily Household Help
│   ├── src/
│   │   ├── config/db.js                 # Mongoose connection helper
│   │   ├── controllers/                 # Domain & admin controllers
│   │   ├── middleware/                  # JWT auth, avatar upload, licence upload
│   │   ├── models/                      # 10 Mongoose schemas
│   │   ├── routes/                      # Modular Express routers (/api/*)
│   │   ├── utils/workflowRules.js       # State transition guards
│   │   ├── app.js                       # Express middleware & API routes
│   │   ├── server.js                    # Startup validation & server listener
│   │   ├── setupDatabase.js             # Collection & index initializer
│   │   ├── seedDemoData.js              # Starter demo accounts & sample records
│   │   └── testDB.js                    # Minimal database write check
│   ├── .env.example                     # Safe backend environment template
│   ├── nodemon.json
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/images/                   # Static service & landing photography
│   ├── src/
│   │   ├── components/layout/           # AuthenticatedLayout shell & styles
│   │   ├── App.jsx                      # Public landing page, modals & routing
│   │   ├── AuthModal.jsx                # Login / signup modal
│   │   ├── CityIllustration.jsx         # Regional landmark cards
│   │   ├── CityNetworkMap.jsx           # Interactive 18-city connected SVG network map
│   │   ├── DriverOnboarding.jsx         # Standalone driver licence component reference
│   │   ├── ProfilePage.jsx              # Profile, avatar, password & licence view
│   │   ├── ReviewsCarousel.jsx          # Bidirectional testimonial marquee
│   │   ├── RoleDashboard.jsx            # Role-specific workspaces & admin console
│   │   ├── data.js                      # City coordinates, routes & fallback services
│   │   └── *.css                        # Theme, layout & component stylesheets
│   ├── .env.example                     # Safe frontend API URL template
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/                                # Viva guide HTML & generator script
├── Sevora_Complete_Project_Viva_Guide.pdf
├── .gitignore
└── README.md
```

---

## Installation & Local Setup

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Environment Configuration

Copy the tracked `.env.example` templates and set your own local values before running the servers:

```powershell
# Backend environment file
Copy-Item backend\.env.example backend\.env

# Frontend environment file
Copy-Item frontend\.env.example frontend\.env
```

In `backend/.env`, replace `JWT_SECRET=replace_this_with_a_long_random_secret` with a unique random secret (the server blocks startup if left as the placeholder):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sevora
JWT_SECRET=<paste-a-long-random-secret-here>
NODE_ENV=development
```

And in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Backend Setup & Database Seeding

Open a terminal in `backend/`:

```powershell
cd backend
npm install
node src/setupDatabase.js        # Optional: pre-creates collections and indexes
node scripts/seedServices.js     # Seeds 15 service categories (including Babysitting & Childcare)
node src/seedDemoData.js         # Optional: creates sample customer/provider/driver/employer accounts
npm run dev                      # Starts Express with nodemon (or use `npm start`)
```

The API listens at `http://localhost:5000` (`http://localhost:5000/api/health`).

> **Note on seed data:** [seedDemoData.js](file:///c:/Users/Niyati/Desktop/sevora/backend/src/seedDemoData.js) and [seedMarketplace.js](file:///c:/Users/Niyati/Desktop/sevora/backend/scripts/seedMarketplace.js) create demo `@sevora.demo` / `@sevora.local` accounts for local exploration; override their default password with `DEMO_SEED_PASSWORD` in `.env` when seeding.

### 3. Frontend Setup

Open a second terminal in `frontend/`:

```powershell
cd frontend
npm install
npm run dev
```

Vite serves the React application at `http://localhost:5173`.

---

## API Endpoints Reference

| Area | Endpoints | Access |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public |
| **Auth & Profile** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/me`, `PATCH /api/auth/password`, `POST /api/auth/me/avatar` | Public (`register`/`login`/`logout`) & Protected |
| **Catalogue** | `GET /api/services`, `GET /api/services/:id` | Public |
| **Providers & Licence** | `GET /api/providers`, `GET /api/providers/me`, `POST /api/providers/me`, `POST /api/providers/me/driver-license`, `GET /api/providers/me/driver-license` | Public (`GET /providers`) & Driver/Provider Protected |
| **Bookings** | `POST /api/bookings`, `GET /api/bookings/my`, `PATCH /api/bookings/:id/status` | Protected |
| **Service Requests** | `GET /api/service-requests`, `GET /api/service-requests/my`, `POST /api/service-requests`, `POST /api/service-requests/:id/accept`, `PATCH /api/service-requests/:id/status` | Protected / Public browse |
| **Businesses & Jobs** | `GET /api/businesses`, `GET /api/businesses/my`, `POST /api/businesses`, `GET /api/jobs`, `GET /api/jobs/my`, `POST /api/jobs`, `PATCH /api/jobs/:id/close` | Public (`GET` browse) & Employer Protected |
| **Applications** | `POST /api/applications`, `GET /api/applications/my`, `GET /api/applications/received`, `PATCH /api/applications/:id/status`, `PATCH /api/applications/:id/withdraw` | Applicant & Employer Protected |
| **Reviews & Reports** | `GET /api/reviews/provider/:providerId`, `POST /api/reviews`, `POST /api/reports`, `GET /api/reports/my`, `GET /api/reports`, `PATCH /api/reports/:id/status` | Mixed Public / Authenticated / Admin |
| **Admin Moderation** | `GET /api/admin/overview`, `GET /api/admin/providers/:id/driver-license`, `PATCH /api/admin/providers/:id/verification`, `PATCH /api/admin/businesses/:id/verification`, `PATCH /api/admin/users/:id/status`, `PATCH /api/admin/jobs/:id/status` | Admin only |

---

## Visual Preview

The landing page, 15+ service categories (including Household Help, Home Cleaning, Home Cooking, Babysitting, Plumbing, Electrical, and Personal Driver), interactive 18-city corridor map, and 5 role workspaces can be explored directly at `http://localhost:5173` after starting the frontend and backend servers. Tracked static service photography resides in `frontend/public/images/`:

- `frontend/public/images/household-help.jpg`
- `frontend/public/images/home-cleaning.jpg`
- `frontend/public/images/home-cook.jpg`
- `frontend/public/images/babysitting.jpg`
- `frontend/public/images/personal-driver.jpg`
- `frontend/public/images/ac-technician.png`
- `frontend/public/images/plumber-worker.png`

---

## Verification & Checks

This repository does not include a pre-configured Jest/Vitest automated test runner. Before committing changes, you can verify syntax, startup, database connectivity, and production bundling using the included tools:

```powershell
# 1. Build the frontend production bundle
cd frontend
npm run build

# 2. Syntax-check backend JavaScript files
cd ..\backend
Get-ChildItem -Path src, scripts -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }

# 3. Verify API health while backend is running
Invoke-RestMethod http://127.0.0.1:5000/api/health
```

---

## Future Scope

- Automated API integration and UI end-to-end test suite (Vitest / Supertest / Playwright) with CI checks.
- Online payment integration and automated digital invoicing for completed bookings.
- Real-time location sharing and in-app chat notifications via WebSockets for active driver trips.
- Cloud object storage integration (such as encrypted private S3/GCS buckets) as an optional alternative to local Multer disk storage.
- Rate limiting and refresh-token rotation for multi-device session hardening.
