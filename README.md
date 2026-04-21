# Project Management System

A full-stack project management system built with React.js, Node.js, and MySQL.

## Features

- Role-based authentication (Admin, Manager, Employee)
- Dashboard with project statistics and quick add functionality
- Project creation and management
- Project assignment to users with progress tracking
- User management (Admin only)
- Quick add features on dashboard for projects and users
- Team member management on project details
- Work progress tracking with percentage and notes

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL Server
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up MySQL database:
   - Create a database named `pms_db`
   - Run the SQL script in `database.sql` to create tables and insert sample data

4. Update `.env` file with your MySQL credentials:
   ```
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=pms_db
   JWT_SECRET=your_jwt_secret_key
   ```

5. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the React development server:
   ```bash
   npm start
   ```

### Sample Users

- Admin: admin@pms.com / password
- Manager: manager@pms.com / password
- Employee: employee@pms.com / password

**Note:** Update the passwords in the database with properly hashed versions using bcrypt.

## API Endpoints

### Authentication
- POST /api/auth/register - Register new user
- POST /api/auth/login - User login
- GET /api/auth/verify - Verify token

### Projects
- GET /api/projects - Get all projects (filtered by role)
- POST /api/projects - Create new project
- GET /api/projects/:id - Get project details
- POST /api/projects/:id/assign - Assign project to user
- PUT /api/projects/:id/progress - Update work progress

### Users
- GET /api/users - Get all users (admin only)
- GET /api/users/profile - Get current user profile

## Database Schema

- users: User information and roles
- projects: Project details
- project_assignments: Links users to projects
- work_progress: Tracks progress on assigned projects

## Technologies Used

- Frontend: React.js, React Router, Axios
- Backend: Node.js, Express.js, JWT, bcrypt
- Database: MySQL
- Authentication: JWT tokens