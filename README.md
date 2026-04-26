# Blogify — MERN Stack Blog Platform

A full-stack blog platform built with MongoDB, Express.js, Next.js, and Node.js.

## Features
- JWT Authentication (register/login)
- CRUD blog posts with image upload (Multer + Cloudinary)
- Role-based access: `user` (own posts) vs `admin` (all posts)
- Search and filter by category
- Admin panel to manage all posts and users
- Responsive UI with Tailwind CSS

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | Next.js 14 |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Images | Multer + Cloudinary |
| Styling | Tailwind CSS |

## Project Structure
```
blogify_2/
├── backend/
│   ├── config/         ← DB + Cloudinary setup
│   ├── models/         ← User.js, Post.js (Mongoose schemas)
│   ├── controllers/    ← auth, post, admin logic
│   ├── routes/         ← auth, post, admin routes
│   ├── middleware/     ← JWT auth, error handler
│   └── server.js       ← Express app entry point
└── frontend/
    ├── app/            ← Next.js pages
    ├── components/     ← Navbar, PostCard, PostForm, Footer
    └── lib/            ← API helper, AuthContext
```

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in .env values
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000
npm run dev
```

## API Endpoints
| Method | URL | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/me | Token | Get current user |
| GET | /api/posts | Public | Get all posts |
| GET | /api/posts/:slug | Public | Get single post |
| POST | /api/posts | Token | Create post |
| PUT | /api/posts/:id | Token | Update post |
| DELETE | /api/posts/:id | Token | Delete post |
| GET | /api/admin/posts | Admin | All posts |
| GET | /api/admin/users | Admin | All users |
| DELETE | /api/admin/posts/:id | Admin | Delete any post |

## Read More
- `HOW_TO_BUILD.md` — step by step build process
- `INTERVIEW_QUESTIONS.md` — 25 viva questions with answers
