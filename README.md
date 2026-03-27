# TaskMaster - To-Do List with User Authentication

A modern, full-featured task management application built with the MERN stack (MongoDB, Express, React, Node.js).

## Features
- **User Authentication**: Secure JWT-based sign-up and login.
- **Task Management**: Full CRUD operations for tasks (Create, Read, Update, Delete).
- **Categorization**: Organize tasks into categories (Work, Personal, Shopping, etc.).
- **Responsive UI**: Premium design with glassmorphism, smooth animations, and interactive elements.
- **Search & Filter**: Easily find and organize your tasks.

## Prerequisites
- Node.js (v16+)
- MongoDB (Running locally on `mongodb://localhost:27017` or use a cloud URI)

## Installation & Setup

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (one has already been created for you) and ensure settings are correct.
4. Start the backend server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Open a second terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```

## Tech Stack
- **Frontend**: React.js, Vite, Axios, React Router, Lucide-React, Framer Motion.
- **Backend**: Node.js, Express, Mongoose, JWT, BcryptJS.
- **Database**: MongoDB.
- **Styling**: Vanilla CSS with modern features (CSS Variables, Flexbox, Grid, Glassmorphism).
