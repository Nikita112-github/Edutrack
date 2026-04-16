# 🎓 EduTrack — Student Management System

A full-stack Student Management System built with **React**, **Node.js (Express)**, and **PostgreSQL**.

---

## 📸 Features

- ✅ Add, Edit, View, Delete students (full CRUD)
- ✅ Auto-generated unique Admission Numbers (`ADM-YYYY-XXXX`)
- ✅ Student photo upload (stored on server)
- ✅ Real-time search by name, email, or admission number
- ✅ Filter by course and year
- ✅ Form validation (frontend + backend)
- ✅ Responsive UI — works on mobile and desktop
- ✅ Pagination
- ✅ Environment variable support

---

## 🧰 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, React Router v6, Vite   |
| Backend    | Node.js, Express.js               |
| Database   | PostgreSQL                        |
| File Upload| Multer                            |
| Validation | express-validator (backend), custom hooks (frontend) |
| Styling    | CSS Modules, CSS Variables        |
| HTTP Client| Axios                             |

---

## 📁 Project Structure

```
student-management/
├── backend/
│   ├── controllers/
│   │   └── studentController.js   # CRUD logic
│   ├── middleware/
│   │   └── upload.js              # Multer config
│   ├── routes/
│   │   └── students.js            # API routes + validation
│   ├── uploads/                   # Stored student photos
│   ├── db.js                      # DB connection + schema init
│   ├── server.js                  # Express app entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx          # Sidebar + topbar
    │   │   ├── StudentForm.jsx     # Reusable add/edit form
    │   │   └── ConfirmModal.jsx    # Delete confirmation
    │   ├── pages/
    │   │   ├── StudentList.jsx     # Dashboard with table
    │   │   ├── AddStudent.jsx      # Add student page
    │   │   ├── EditStudent.jsx     # Edit student page
    │   │   └── StudentDetail.jsx   # Student profile view
    │   ├── utils/
    │   │   └── api.js             # Axios instance + API calls
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── package.json
```

---

## ⚙️ Setup Instructions

### Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org)
- **PostgreSQL** v14 or higher — [Download](https://www.postgresql.org/download/)
- **Git** — [Download](https://git-scm.com)

---

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/student-management.git
cd student-management
```

---

### 2. PostgreSQL Database Setup

Open your PostgreSQL client (psql or pgAdmin) and run:

```sql
CREATE DATABASE student_management;
```

> The table structure, triggers, and sequences are **auto-created** when the backend server starts for the first time.

---

### 3. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `backend/.env` with your values:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=student_management
DB_USER=postgres
DB_PASSWORD=your_actual_password
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

✅ Server will start at `http://localhost:5000`  
✅ Database tables and triggers will be auto-initialized  
✅ You should see:
```
✅ Database initialized successfully
🚀 Server running on http://localhost:5000
```

---

### 4. Frontend Setup

Open a **new terminal**:

```bash
cd frontend
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

✅ App will open at `http://localhost:5173`

---

## 🔌 API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint           | Description                     |
|--------|--------------------|---------------------------------|
| GET    | `/students`        | Get all students (paginated)    |
| GET    | `/students/:id`    | Get a single student            |
| POST   | `/students`        | Add a new student (multipart)   |
| PUT    | `/students/:id`    | Update a student (multipart)    |
| DELETE | `/students/:id`    | Delete a student                |
| GET    | `/health`          | Server health check             |

### Query Parameters for `GET /students`

| Param    | Type   | Description                         |
|----------|--------|-------------------------------------|
| `search` | string | Filter by name, email, admission no.|
| `course` | string | Filter by exact course name         |
| `year`   | number | Filter by year (1–6)                |
| `page`   | number | Page number (default: 1)            |
| `limit`  | number | Results per page (default: 10)      |

### Example Requests

```bash
# Get all students
GET /api/students

# Search students
GET /api/students?search=rahul&course=BCA&page=1

# Add student (multipart/form-data)
POST /api/students
Fields: name, email, mobile, gender, date_of_birth, course, year, address
File:   photo (optional, image/*)

# Update student
PUT /api/students/5
(same fields as POST)

# Delete student
DELETE /api/students/5
```

---

## 🗄️ Database Schema

```sql
CREATE TABLE students (
  id               SERIAL PRIMARY KEY,
  admission_number VARCHAR(20)  UNIQUE NOT NULL,  -- Auto: ADM-YYYY-XXXX
  name             VARCHAR(100) NOT NULL,
  email            VARCHAR(150) UNIQUE NOT NULL,
  mobile           VARCHAR(15)  NOT NULL,
  gender           VARCHAR(10)  NOT NULL,
  date_of_birth    DATE         NOT NULL,
  course           VARCHAR(100) NOT NULL,
  year             INTEGER      NOT NULL CHECK (year BETWEEN 1 AND 6),
  address          TEXT         NOT NULL,
  photo_url        VARCHAR(255),
  created_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);
```

**Admission Number** is auto-generated via a PostgreSQL trigger on insert:
- Format: `ADM-2025-0001`, `ADM-2025-0002`, etc.

---

## ✅ Validation Rules

| Field         | Rules                                         |
|---------------|-----------------------------------------------|
| Name          | Required, max 100 characters                 |
| Email         | Required, valid email format, unique          |
| Mobile        | Required, valid 10-digit Indian number        |
| Gender        | Required, one of: Male / Female / Other       |
| Date of Birth | Required, valid date                          |
| Course        | Required                                      |
| Year          | Required, integer between 1–6                |
| Address       | Required                                      |
| Photo         | Optional, image only (jpg/png/webp), max 5MB  |

---

## 🚀 Build for Production

**Frontend:**
```bash
cd frontend
npm run build
# Output in frontend/dist/
```

**Backend (with PM2):**
```bash
npm install -g pm2
cd backend
pm2 start server.js --name student-api
```

---

## 🌐 Deployment Options

| Service  | For       | Guide                                      |
|----------|-----------|--------------------------------------------|
| Vercel   | Frontend  | Import `frontend/` folder, set env vars    |
| Render   | Backend   | Connect repo, set root to `backend/`       |
| Railway  | Full-stack + DB | One-click PostgreSQL + Node deploy    |
| Supabase | Database  | Use connection string as `DATABASE_URL`    |

---

## 🛠️ Troubleshooting

**`ECONNREFUSED` on backend start:**
- Make sure PostgreSQL is running: `pg_ctl status`
- Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` in `.env`

**CORS errors in browser:**
- Ensure `FRONTEND_URL` in `backend/.env` matches your Vite dev server URL exactly

**Photo not showing:**
- Confirm `VITE_API_BASE_URL` is set in `frontend/.env`
- Check that `backend/uploads/` directory exists

---

## 👨‍💻 Author

Built as a technical assessment for **Junior Full Stack Developer** position.

- **Stack**: React + Express + PostgreSQL
- **Submitted**: April 2026
