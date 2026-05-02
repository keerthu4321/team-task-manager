# TaskFlow — Team Task Manager

A full-stack team task management app built with React, Node.js, Express, and MongoDB.

---

## 📁 Folder Structure

```
team-task-manager/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── middleware/
│   │   └── auth.js             # JWT auth + role check
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js             # POST /signup, /login, GET /me
│   │   ├── projects.js         # CRUD + members
│   │   └── tasks.js            # CRUD + dashboard
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Layout.js       # Sidebar layout
    │   ├── context/
    │   │   └── AuthContext.js  # JWT auth state
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Projects.js
    │   │   └── ProjectDetail.js
    │   ├── utils/
    │   │   └── api.js          # Axios API helpers
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    ├── package.json
    └── .env.example
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier works)

### 1. Clone & install backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 2. Install & start frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edit .env: REACT_APP_API_URL=http://localhost:5000/api
npm start
```

App runs at: http://localhost:3000  
API runs at: http://localhost:5000

---

## 🔑 API Routes

### Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | /api/auth/signup | Public | Register user |
| POST | /api/auth/login | Public | Login user |
| GET | /api/auth/me | Private | Get current user |

### Projects
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /api/projects | Private | List my projects |
| POST | /api/projects | Private | Create project |
| GET | /api/projects/:id | Member | Get project |
| PUT | /api/projects/:id | Admin | Update project |
| DELETE | /api/projects/:id | Admin | Delete project |
| POST | /api/projects/:id/members | Admin | Add member |
| DELETE | /api/projects/:id/members/:uid | Admin | Remove member |

### Tasks
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | /api/tasks/dashboard | Private | My task summary |
| GET | /api/tasks/project/:id | Member | Project tasks |
| POST | /api/tasks | Admin | Create task |
| PUT | /api/tasks/:id | Admin/Assignee | Update task |
| DELETE | /api/tasks/:id | Admin | Delete task |

---

## 🛠️ Environment Variables

### Backend `.env`
```
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/taskflow
JWT_SECRET=change_this_to_a_long_random_string
NODE_ENV=development
```

### Frontend `.env`
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🚢 Deploy to Railway

### Backend
1. Push your code to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select the `backend` folder (or use a monorepo root)
4. Add environment variables in Railway dashboard:
   - `MONGODB_URI` — your MongoDB Atlas URI
   - `JWT_SECRET` — a long random string
   - `NODE_ENV=production`
5. Railway auto-detects Node.js and runs `npm start`
6. Copy the generated Railway URL (e.g. `https://taskflow-api.up.railway.app`)

### Frontend
1. New Project → Deploy from GitHub → select `frontend` folder
2. Add environment variable:
   - `REACT_APP_API_URL=https://your-backend.up.railway.app/api`
3. Set build command: `npm run build`
4. Set start command: `npx serve -s build`
5. Deploy!

---

## 🎥 Demo Video Script (2–3 min)

**[0:00–0:15] Intro**
"Hi! Today I'll demo TaskFlow — a full-stack team task manager built with React, Node.js, and MongoDB."

**[0:15–0:40] Register & Login**
"Let me create an account. I'll sign up with my name, email, and password. On submit, a JWT token is saved and I'm redirected to the dashboard."

**[0:40–1:10] Dashboard**
"The dashboard shows my task summary — total, pending, in-progress, completed, and overdue counts. Recent tasks assigned to me appear here."

**[1:10–1:40] Create a Project**
"I'll go to Projects and create a new one. As the creator, I automatically become an Admin. I can add team members by their email and assign them Admin or Member roles."

**[1:40–2:10] Create & Manage Tasks**
"Inside the project, tasks are shown in a Kanban-style board — Pending, In Progress, Completed. As Admin I can create tasks, assign them to members, set priority and due date. Members can move their own tasks between statuses."

**[2:10–2:30] Overdue Tracking**
"Any task past its due date is highlighted in red automatically — no manual work needed."

**[2:30–2:50] Role-Based Access**
"Admins can create tasks, add/remove members, and delete the project. Members can only update their own task statuses — the UI adapts accordingly."

**[2:50–3:00] Closing**
"That's TaskFlow — a clean, role-based team task manager. Full source code and deployment steps are in the README. Thanks!"

---

## ✨ Features Summary

- JWT authentication (signup / login / protected routes)
- Role-based access control (Admin vs Member)
- Project management with team members
- Kanban task board (Pending / In Progress / Completed)
- Task assignment, priority levels, due dates
- Automatic overdue detection
- Dashboard with task stats
- Clean dark UI with React Router
