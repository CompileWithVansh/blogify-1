# Blogify — Full-Stack Blog Platform

**Live Demo:** [https://blogify-frontend-j39s.onrender.com](https://blogify-frontend-j39s.onrender.com)

A full-stack blog platform built with Next.js, Node.js, Express, and MongoDB. Supports JWT authentication, image uploads via Cloudinary, role-based access control, and an admin panel.

---

## Features

- JWT-based register/login with protected routes
- Create, edit, and delete blog posts with image uploads (Multer + Cloudinary)
- Role-based access: `user` (own posts) vs `admin` (all posts + users)
- Search and filter posts by category
- Admin panel to manage all posts and users
- Slug-based post URLs
- Auto-generated emoji avatars via DiceBear fun-emoji (unique per username, regeneratable)
- Toast notifications (Sonner)
- Responsive UI with Tailwind CSS

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | Next.js 14, React 18, Tailwind CSS  |
| Backend   | Node.js, Express.js                 |
| Database  | MongoDB + Mongoose                  |
| Auth      | JWT + bcryptjs                      |
| Images    | Multer + Cloudinary                 |
| HTTP      | Axios                               |
| Avatars   | DiceBear fun-emoji API              |
| Icons     | Lucide React                        |

---

## Project Structure

```
blogify/
├── backend/
│   ├── config/         ← DB + Cloudinary setup
│   ├── controllers/    ← auth, post, admin logic
│   ├── middleware/     ← JWT auth, error handler
│   ├── models/         ← User.js, Post.js (Mongoose schemas)
│   ├── routes/         ← auth, post, admin routes
│   └── server.js       ← Express entry point
└── frontend/
    ├── app/
    │   ├── (auth)/     ← login, register pages
    │   └── (main)/     ← blog, dashboard, admin, profile pages
    ├── components/     ← Navbar, Footer, PostCard, PostForm
    └── lib/            ← API helper, AuthContext, avatar utils
```

---

## Avatars

User avatars are auto-generated using the [DiceBear fun-emoji](https://www.dicebear.com/styles/fun-emoji/) style — expressive emoji-style faces seeded by the username, so every writer gets a unique and playful avatar with no uploads required. Users can also regenerate their avatar with a random seed from their profile page.

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier works)
- Cloudinary account (free tier works)

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/blogify
JWT_SECRET=your_random_secret
JWT_EXPIRE=7d
CLOUDINARY_NAME=your_cloud_name
CLOUDINARY_KEY=your_api_key
CLOUDINARY_SECRET=your_api_secret
ADMIN_EMAIL=your_email@example.com
FRONTEND_URL=http://localhost:3000
PORT=5000
```

> The first user to register with `ADMIN_EMAIL` automatically gets the `admin` role.

```bash
npm run dev   # development (nodemon)
npm start     # production
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
```

Fill in `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```bash
npm run dev     # development
npm run build   # production build
npm start       # production server
```

---

## API Reference

### Auth

| Method | Endpoint         | Auth   | Description      |
|--------|------------------|--------|------------------|
| POST   | /api/auth/register | Public | Register user  |
| POST   | /api/auth/login    | Public | Login user     |
| GET    | /api/auth/me       | Token  | Get current user |

### Posts

| Method | Endpoint           | Auth   | Description       |
|--------|--------------------|--------|-------------------|
| GET    | /api/posts         | Public | Get all posts     |
| GET    | /api/posts/:slug   | Public | Get single post   |
| POST   | /api/posts         | Token  | Create post       |
| PUT    | /api/posts/:id     | Token  | Update post       |
| DELETE | /api/posts/:id     | Token  | Delete post       |

### Admin

| Method | Endpoint              | Auth  | Description       |
|--------|-----------------------|-------|-------------------|
| GET    | /api/admin/posts      | Admin | All posts         |
| GET    | /api/admin/users      | Admin | All users         |
| DELETE | /api/admin/posts/:id  | Admin | Delete any post   |

---

## Environment Variables Reference

### Backend (`backend/.env`)

| Variable           | Description                              |
|--------------------|------------------------------------------|
| `MONGODB_URI`      | MongoDB connection string                |
| `JWT_SECRET`       | Secret key for signing JWTs             |
| `JWT_EXPIRE`       | Token expiry duration (e.g. `7d`)       |
| `CLOUDINARY_NAME`  | Cloudinary cloud name                   |
| `CLOUDINARY_KEY`   | Cloudinary API key                      |
| `CLOUDINARY_SECRET`| Cloudinary API secret                   |
| `ADMIN_EMAIL`      | Email that receives admin role on signup |
| `FRONTEND_URL`     | Allowed CORS origin                     |
| `PORT`             | Server port (default: 5000)             |

### Frontend (`frontend/.env.local`)

| Variable               | Description              |
|------------------------|--------------------------|
| `NEXT_PUBLIC_API_URL`  | Backend API base URL     |
| `NEXT_PUBLIC_APP_URL`  | Frontend base URL        |
