# College Event Management System (CampusEvents)

A full-stack web application for managing college events — allowing students to discover and register for events, organizers to create and manage them, and admins to oversee everything.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 (Vite) + Tailwind CSS v4 + React Router v6 |
| Backend | Node.js + Express |
| Database | Supabase (PostgreSQL) |
| Auth | JWT + bcrypt |
| Extras | Nodemailer, QRCode, Cloudinary, PDFKit |

## Features

### Student
- Browse & search events with filters (category, date, fee type)
- Register / cancel registration
- QR-code ticket with event details
- Submit feedback & ratings after attending
- Download participation certificate (PDF)
- In-app notifications

### Organizer
- Create / edit / delete events with poster upload
- Events auto-submitted for admin approval
- View registrations & mark attendance
- View feedback and stats

### Admin
- Approve / reject events with comments
- Manage users (role change), venues, categories
- Analytics dashboard with charts
- Venue time clash prevention

## Getting Started

### Prerequisites
- Node.js 18+
- Supabase account (or local PostgreSQL)
- (Optional) Cloudinary account for poster uploads
- (Optional) Gmail app password for emails

### 1. Clone & Install

```bash
# Server
cd server
cp .env.example .env    # Edit with your values
npm install

# Client
cd ../client
npm install
```

### 2. Database Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the contents of `server/config/schema.sql`
3. Copy your Supabase URL and Service Role Key to `server/.env`

### 3. Environment Variables

Edit `server/.env`:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=any-random-string-here
CLIENT_URL=http://localhost:5173
```

### 4. Seed Database

```bash
cd server
npm run seed
```

This creates:
- 1 Admin, 2 Organizers, 10 Students
- 5 Categories, 3 Venues, 8 Events
- All passwords: `password123`

### 5. Run

```bash
# Terminal 1 — Server (port 5000)
cd server
npm run dev

# Terminal 2 — Client (port 5173)
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | password123 |
| Organizer | techclub@college.edu | password123 |
| Organizer | cultural@college.edu | password123 |
| Student | alice@college.edu | password123 |
| Student | bob@college.edu | password123 |

## API Documentation

See the [API summary](#api-endpoints) below.

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| POST | /api/auth/forgot-password | Send reset email |
| POST | /api/auth/reset-password | Reset password |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/events | List events (filters, pagination) |
| GET | /api/events/:id | Get event details |
| POST | /api/events | Create event (organizer) |
| PUT | /api/events/:id | Update event (organizer) |
| DELETE | /api/events/:id | Delete event (organizer) |
| PATCH | /api/events/:id/status | Approve/reject (admin) |
| POST | /api/events/:id/register | Register for event |
| DELETE | /api/events/:id/register | Cancel registration |
| GET | /api/events/:id/registrations | View registrants (organizer) |
| POST | /api/events/:id/feedback | Submit feedback |
| GET | /api/events/:id/feedback | Get feedback |

### Registrations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/registrations/my | My registrations |
| GET | /api/registrations/:id/ticket | Get QR ticket |
| GET | /api/registrations/:id/certificate | Download certificate PDF |
| PATCH | /api/registrations/:id/attend | Mark attendance |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/stats | Dashboard analytics |
| GET/PATCH/DELETE | /api/admin/users | User management |
| GET/POST/PUT/DELETE | /api/admin/venues | Venue management |
| GET/POST/PUT/DELETE | /api/admin/categories | Category management |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notifications | Get notifications |
| PATCH | /api/notifications/:id/read | Mark as read |
| PATCH | /api/notifications/read-all | Mark all as read |

## Project Structure

```
CEM/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Route pages
│   │   ├── services/        # API client
│   │   ├── App.jsx          # Router
│   │   ├── main.jsx         # Entry point
│   │   └── index.css        # Design system
│   ├── index.html
│   └── vite.config.js
│
├── server/                  # Express backend
│   ├── config/              # Supabase, Cloudinary, Email, Schema
│   ├── controllers/         # Business logic
│   ├── middleware/           # Auth, errors, uploads
│   ├── routes/              # API routes
│   ├── utils/               # Seed script
│   └── index.js             # Server entry
│
└── README.md
```
