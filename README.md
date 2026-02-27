# 📝 TaskFlow API  
A Secure TODO Management System built with FastAPI

TaskFlow API is a lightweight yet structured backend application that allows users to manage their personal tasks securely using JWT authentication. The project focuses on clean architecture, modular design, and practical API development using FastAPI.

---

## 🚀 Tech Stack

- **FastAPI** – Modern, high-performance web framework
- **SQLAlchemy** – ORM for database interaction
- **SQLite** – Lightweight relational database
- **JWT (JSON Web Tokens)** – Secure authentication
- **Uvicorn** – ASGI server

---

## 🔐 Core Functionalities

### 👤 Authentication
- User Registration
- Secure Login
- JWT-based Access Control
- Password Hashing

### ✅ Task Management
- Create new tasks
- View all personal tasks
- Update existing tasks
- Delete tasks
- Mark tasks as completed

### 🔎 Advanced Features
- Search tasks by keyword
- Filter by completion status
- Filter by priority
- Pagination support
- Due date tracking

---

## 📁 Project Structure

```
app/
 ├── main.py          # Application entry point
 ├── models.py        # Database models
 ├── schemas.py       # Pydantic schemas
 ├── crud.py          # Database operations
 ├── database.py      # Database configuration
 ├── security.py      # JWT & password logic
 ├── deps.py          # Dependency management
 └── routers/         # Route handlers
web/
 ├── index.html
 ├── app.js
 └── styles.css
```

---

## ⚙️ Setup Instructions

### 1️⃣ Create Virtual Environment

```bash
python -m venv venv
```

Activate:

**Windows**
```bash
venv\Scripts\activate
```

**macOS/Linux**
```bash
source venv/bin/activate
```

---

### 2️⃣ Install Dependencies

```bash
pip install -r requirements.txt
```

---

### 3️⃣ Configure Environment

Create a `.env` file from the example:

```bash
copy .env.example .env      # Windows
# cp .env.example .env      # macOS/Linux
```

Update secret key and configurations if required.

---

### 4️⃣ Run the Application

```bash
uvicorn app.main:app --reload
```

Server will start at:

```
http://127.0.0.1:8000
```

---

## 📚 API Documentation

FastAPI automatically generates interactive documentation:

- Swagger UI → http://127.0.0.1:8000/docs
- ReDoc → http://127.0.0.1:8000/redoc

---

## 🔑 API Endpoints Overview

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/token` | Login and receive JWT |

### Tasks (Protected Routes)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/todos` | Create task |
| GET | `/todos` | List tasks (supports filters) |
| GET | `/todos/{id}` | Get single task |
| PATCH | `/todos/{id}` | Update task |
| DELETE | `/todos/{id}` | Delete task |

---

## 🐳 Docker Support (Optional)

Build image:

```bash
docker build -t taskflow-api .
```

Run container:

```bash
docker run -p 8000:8000 --env-file .env taskflow-api
```

---

## 💾 Database

- SQLite database file stored locally.
- Tables are auto-created during startup.
- No migration tool included (kept minimal for academic purpose).

---

## 🖥️ Frontend Interface

After starting the backend, open:

```
http://127.0.0.1:8000/
```

You can:
- Register / Login
- Interact with tasks
- Use chat-style commands to manage todos

---

## 📌 Project Highlights

- Modular folder structure
- Secure token-based authentication
- Clean separation of concerns
- Beginner-friendly yet scalable design
- Suitable for academic submission and portfolio projects

---

## 👨‍💻 Author

Om Pandey
Lovely Professional University
Developed as part of an academic backend development assignment using FastAPI.
