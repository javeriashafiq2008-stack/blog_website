# Full-Stack Blog Web Application

This project is a full-stack blog application developed using a modern web development stack. Originally built as a secure authentication system, it has been expanded to include comprehensive blogging functionalities with user-restricted access.

## Features
* **Secure Authentication:** User registration and login utilizing password hashing and JSON Web Tokens (JWT).
* **Blog Management:** Complete CRUD operations allowing users to create, read, update, and delete blog posts.
* **Protected Routes:** Restructured access ensuring only authenticated users can manage or modify blog content.
* **Environment Security:** Protection of sensitive database credentials and API keys using environment variables.

## Tech Stack
* **Frontend:** React.js (Vite)
* **Backend:** Node.js, Express.js
* **Database:** MySQL
* **Authentication:** JSON Web Tokens (JWT)

## Project Structure

```
my-project-root/
├── backend/          # Express API, models, routes, uploads
├── frontend/         # Vite + React client
├── .gitignore
└── README.md
```

## Setup and Installation

### 1. Clone the repository

```bash
git clone https://github.com/javeriashafiq2008-stack/mern-auth-project.git
cd mern-auth-project
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with your database and API credentials:

```env
DB_HOST=localhost
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=your_database
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend server (runs on port 3000):

```bash
node server.cjs
# or with auto-reload:
npx nodemon server.cjs
```

### 3. Frontend setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server starts on `http://localhost:5173` and connects to the backend at `http://localhost:3000/blogapp`.

## Running in Development

| Service  | Directory   | Command              | URL                        |
|----------|-------------|----------------------|----------------------------|
| Backend  | `backend/`  | `node server.cjs`    | `http://localhost:3000`    |
| Frontend | `frontend/` | `npm run dev`        | `http://localhost:5173`    |

> **Important:** Always start the backend from the `backend/` folder so relative paths (uploads, `.env`, config) resolve correctly.
