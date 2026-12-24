# Campus Event Registration System (`fsd3-mt2`)

## Live Deployment (Render)
- **Frontend:** https://fsd3-mt2-frontend-n73t.onrender.com
- **Backend API:** https://fsd3-mt2-yb7h.onrender.com
  - Events API: https://fsd3-mt2-yb7h.onrender.com/api/events
  - Registrations API: https://fsd3-mt2-yb7h.onrender.com/api/registrations

Full Stack Development – MT2 Practical Examination project built using **React.js (Vite)**, **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**.

**Submitted by:** Bharat Pratap Singh (`2500320100391`)

---

## Features

### Module 1: Event Management
- Add a new campus event (`Workshop`, `Seminar`, `Hackathon`, `Competition`)
- Display all available events with live seat counts and capacity bars
- Search events by title (backend-powered case-insensitive search) and filter by category
- Delete an existing event (also cleans up associated registrations)

### Module 2: Student Registration
- Register a student for an available campus event via a validated form
- Select an event from live MongoDB records (full events are disabled)
- Prevent duplicate registration by the same student (checked by both `rollNumber` and `email` per `eventId`)
- Verify the selected event exists and has remaining capacity
- Display all registered students with full selected event details and live filtering

### Pages
1. **Dashboard** – Total events, total registrations, capacity, open seats, category breakdown, upcoming events, and recent registrations.
2. **Manage Events** – Add Event form + searchable Event List with Delete controls.
3. **Student Registration** – Student registration form with event dropdown and validation.
4. **View Registrations** – Searchable table of registered students and their selected events.

---

## Folder Structure

```text
fsd3-mt2/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── EventForm.jsx
│   │   │   ├── EventList.jsx
│   │   │   ├── RegistrationForm.jsx
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Events.jsx
│   │   │   └── Registrations.jsx
│   │   ├── services/
│   │   │   ├── event.service.js
│   │   │   └── registration.service.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Event.js
│   │   └── Registration.js
│   ├── controllers/
│   │   ├── event.controller.js
│   │   └── registration.controller.js
│   ├── routes/
│   │   ├── event.routes.js
│   │   └── registration.routes.js
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Database Schema (`CampusEventDB`)

MongoDB database name: **`CampusEventDB`** (enforced via Mongoose `dbName`).  
Both schemas enable `timestamps: true` (`createdAt`, `updatedAt`).

### Collection: `events`
| Field | Type | Constraints |
| --- | --- | --- |
| `title` | String | Required |
| `description` | String | Required |
| `category` | String | Required (`Workshop`, `Seminar`, `Hackathon`, `Competition`) |
| `venue` | String | Required |
| `eventDate` | Date | Required |
| `maxParticipants` | Number | Required, min `1` |

### Collection: `registrations`
| Field | Type | Constraints |
| --- | --- | --- |
| `studentName` | String | Required |
| `rollNumber` | String | Required (normalized uppercase) |
| `email` | String | Required (normalized lowercase) |
| `department` | String | Required |
| `eventId` | ObjectId | Required, ref `'Event'` |

Compound unique indexes prevent duplicate registrations for the same event:
- `{ rollNumber: 1, eventId: 1 }`
- `{ email: 1, eventId: 1 }`

---

## REST API Endpoints

### Events
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/events` | Add a new event |
| `GET` | `/api/events` | Get all events (supports optional `?search=<title>&category=<name>`) |
| `DELETE` | `/api/events/:id` | Delete an event and its associated registrations |

### Student Registrations
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/registrations` | Register a student for an event |
| `GET` | `/api/registrations` | Get all registrations with populated event details |

---

## Local Setup & Execution

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local MongoDB service or MongoDB Atlas cluster)

### 1. Backend Setup
```bash
cd backend
npm install
# Copy .env.example to .env and update MONGO_URI if using MongoDB Atlas
npm run dev
```
The backend server runs at `http://localhost:5000`.

### 2. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
# Copy .env.example to .env (defaults to VITE_API_URL=http://localhost:5000)
npm run dev
```
The frontend app runs at `http://localhost:5173`.

---

## Environment Variables

Do **not** commit `.env` files to GitHub. Reference templates are provided:

- `backend/.env.example`:
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/CampusEventDB
  CLIENT_URL=http://localhost:5173
  ```
- `frontend/.env.example`:
  ```env
  VITE_API_URL=http://localhost:5000
  ```

---

## GitHub Submission Steps

From the `fsd3-mt2/` root directory:
```bash
git init
git add .
git commit -m "Initial commit: Campus Event Registration System"
git branch -M main
git remote add origin https://github.com/<your-username>/fsd3-mt2.git
git push -u origin main
```

Verify on GitHub that:
- Both `frontend/` and `backend/` folders are visible.
- Neither `node_modules/` nor `.env` files are uploaded.
- `.env.example` files and `README.md` are present.

---

## Deployment on Render

### 1. Deploy Backend (Web Service)
- Create a **New Web Service** connected to your `fsd3-mt2` repository.
- **Root Directory:** `backend`
- **Environment:** `Node`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `MONGO_URI` = your MongoDB Atlas connection string
  - `CLIENT_URL` = your deployed frontend Render URL (or `*` initially, then restrict)
  - `PORT` = Render assigns automatically (handled by `process.env.PORT || 5000`)

### 2. Deploy Frontend (Static Site)
- Create a **New Static Site** connected to your `fsd3-mt2` repository.
- **Root Directory:** `frontend`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL` = your deployed backend Render URL (e.g., `https://fsd3-mt2-backend.onrender.com`)

After deploying the frontend, update `CLIENT_URL` on the backend Web Service with the frontend URL and redeploy if needed.
