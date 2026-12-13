# Fixzy — Home Service Booking Platform

Fixzy is a full-stack **MERN** web application for booking and managing home repair and maintenance services (plumbing, cleaning, electrical, AC servicing, packing, and more) with dedicated portals for **Customers**, **Staff**, and **Administrators**.

---

## Tech Stack

- **Frontend:** React 19, React Router 7, Axios, Bootstrap 5, Bootstrap Icons (`frontend/`)
- **Backend:** Node.js (`>=18`), Express 5, Mongoose 8, Multer (`memoryStorage`), bcryptjs, CORS, dotenv (`backend/`)
- **Database & Media Storage:** MongoDB Atlas (`Fixzydnb` — collections: `Services`, `Staff`, `Booking`, `Customer`, `Media`)
- **Deployment:** Backend hosted on **Render** (`https://fixzy-backend.onrender.com`), Frontend configured for **Netlify** via `netlify.toml`

---

## Key Features

### Customer Portal
- Browse available services with live search (`/book-service`)
- Schedule appointments with date/time validation (`/book-now`)
- View booking status (`Pending`, `Assigned`, `Accepted`, `Completed`) and cancel bookings (`/my-bookings`)
- Customer sign up and login (`/register`, `/customerlogin`)

### Staff Portal
- Staff registration and authentication (`/stafflogin`)
- Technician dashboard showing unassigned queue, assigned visits, and job completion actions (`/staff-dashboard`)

### Admin Panel
- Environment-backed admin authentication (`/Admincheck`)
- Overview dashboard with live counts (`/admin`)
- Full management for Services (`/admin/service`), Bookings (`/admin/bookings`), Customers (`/admin/customer`), Staff (`/admin/staff`), and Job Assignment (`/Assign-roles`)

### Cloud-Native Media Storage
- Service and staff images are uploaded in memory via Multer (`backend/utils/mediaStorage.js`), stored in the MongoDB Atlas `Media` collection (`backend/models/Media.js`), and served with caching headers at `/uploads/:filename`.

---

## Project Structure

```text
fixzy-home-service/
├── .gitignore                  # Ignores node_modules/, .env files, and build/
├── netlify.toml                # Netlify monorepo build & SPA redirect rules
├── README.md
├── backend/
│   ├── .env.example            # Backend environment template
│   ├── package.json
│   ├── server.js               # Express entry point, Atlas connection, /uploads route
│   ├── models/                 # Booking, Customer, Media, Service, Staff schemas
│   ├── routes/                 # admin, booking, customer, services, staff APIs
│   └── utils/mediaStorage.js   # MongoDB Atlas Media upload/delete helpers
└── frontend/
    ├── .env.example            # Frontend API URL template
    ├── package.json
    ├── public/                 # Static HTML, _redirects, and bundled UI images
    └── src/
        ├── App.js              # Routes & ProtectedRoute role guards
        ├── config/api.js       # API_BASE_URL & getUploadUrl()
        ├── Component/          # Page & dashboard components
        └── componentcss/       # Component stylesheets
```

---

## Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/YugMoradiya22/fixzy-home-service.git
cd fixzy-home-service
```

### 2. Configure & Run Backend
Create `backend/.env` based on `backend/.env.example`:
```env
PORT=3001
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/Fixzydnb
JWT_SECRET=change-this-to-a-strong-random-secret
CORS_ORIGIN=*
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=change-this-admin-password
```

Install dependencies and start the server:
```bash
cd backend
npm install
npm start
```

### 3. Configure & Run Frontend
Optionally create `frontend/.env` from `frontend/.env.example` (set to `http://localhost:3001` for a local backend, or `https://fixzy-backend.onrender.com` for the Render API):
```env
REACT_APP_API_URL=https://fixzy-backend.onrender.com
```

Install dependencies and start React:
```bash
cd frontend
npm install
npm start
```

---

## API Overview

| Method & Endpoint | Description |
| --- | --- |
| `GET /api/health` | Backend and MongoDB Atlas connection status |
| `GET /api/dashboard-stats` | Document counts for customers, staff, services, bookings |
| `GET /uploads/:filename` | Serves cached binary images stored in Atlas `Media` |
| `/api/service/*` | Service CRUD operations and image upload |
| `/api/staff/*` | Staff registration, login, CRUD, and job endpoints |
| `/api/booking/*` | Booking creation, customer lookup, assignment, and updates |
| `/api/customers/*` | Customer registration, login, and management |
| `POST /api/admin/login` | Admin login validated against `ADMIN_EMAIL` / `ADMIN_PASSWORD` |

---

## Deployment Notes

- **Backend (Render):** Set Root Directory to `backend`, Build Command `npm install`, Start Command `npm start`, and add all keys from `backend/.env.example` under **Environment Variables**.
- **Frontend (Netlify):** `netlify.toml` automatically sets `base = "frontend"`, `command = "npm run build"`, `publish = "build"`, and SPA `/* -> /index.html` redirects.
