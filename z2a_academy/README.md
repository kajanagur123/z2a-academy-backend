# Z2A Academy (Tuition Centre) — Demo Project

This package contains a ready-to-run demo of a tuition centre website **Z2A Academy** with:
- Student portal (search by Roll + DOB, view results, download PDF)
- Admin portal (login with Username: `Z2A`, Password: `1234`, add student results)
- Backend: Node.js + Express API
- Database: MySQL

## What's included
- `frontend/` — Static HTML/CSS/JS (student and admin pages)
- `backend/` — Express server code and package.json
- `create_db.sql` — SQL script to create database & tables
- `.env.example` — example environment variables

## Quick local setup (Linux / macOS / Windows WSL)
1. Install Node.js (v16+) and MySQL server.
2. Create DB & tables:
   - Open MySQL client and run: `SOURCE /path/to/create_db.sql;`
   - Or run the SQL file content in your MySQL GUI.
3. Copy backend/.env.example to backend/.env and edit DB credentials.
4. Install dependencies and start server:
   ```bash
   cd backend
   npm install
   npm start
   ```
5. Open the app in a browser:
   - Student portal: http://localhost:3000
   - Admin portal: http://localhost:3000/admin.html
   - Admin credentials: Username `Z2A`, Password `1234`

## API overview
- `POST /api/admin/login` — login, returns JWT
- `POST /api/admin/students` — add student (admin auth required)
- `GET /api/students?roll=...&dob=...` — get student by roll & dob (student portal)
- `GET /api/admin/students/:roll` — admin fetch by roll (admin auth required)

## Deploy (short guide)
- Push repository to GitHub.
- Backend: Use Render / Heroku / Railway / DigitalOcean App — set environment variables from `.env`.
  - Start command: `npm start`
- Frontend: Use Netlify / Vercel / GitHub Pages to serve `/frontend` as static site (or serve from backend static route).

## Notes
- This is a demo. For production, secure admin credentials, use HTTPS, stronger auth, input validation, and sanitize data.
- The PDF download for students uses jsPDF (client-side). If you need server-side PDF generation, we can add that.

