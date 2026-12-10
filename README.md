# CampusFind – Sai University Lost and Found Portal

A responsive full-stack lost-and-found portal built with HTML, CSS, JavaScript, Node.js, Express and MongoDB.

## Features
- Student registration, login and logout using JWT authentication.
- Create Lost and Found reports with optional image upload.
- Search and filter by keyword, category, location and listing type.
- Submit ownership claims and track claim status.
- Student dashboard for personal listings and claims.
- Admin dashboard with statistics, listing moderation and claim approval/rejection.
- Password hashing with bcrypt and role-protected admin APIs.

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas
- npm

## Setup (Windows PowerShell)
1. Extract the project ZIP.
2. Open terminal in the `backend` folder:
   ```powershell
   cd campus-lost-found-complete/backend
   npm install
   ```
3. Copy `.env.example` to `.env` and edit the values:
   ```powershell
   Copy-Item .env.example .env
   ```
   Set `MONGODB_URI`, a long random `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
4. Make sure MongoDB is running locally, or use your MongoDB Atlas connection string.
5. Start the application:
   ```powershell
   npm run dev
   ```
6. Open **https://campus-lost-found-sai-university.onrender.com/** in your browser.

The Express server serves the frontend, so use the above URL rather than opening HTML files directly.

## Admin login
The first admin account is created automatically when the server starts if the configured `ADMIN_EMAIL` does not exist. Use the email and password in your `.env`. Change the example password before using the app. Do not share the `.env` file or commit it to GitHub.

## Main API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register student |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Logged in | Current user |
| GET | `/api/items` | Public | Search/list items |
| POST | `/api/items` | Logged in | Create item report (multipart form, image field `image`) |
| GET | `/api/items/mine` | Logged in | My listings |
| PATCH | `/api/items/:id` | Owner/Admin | Update listing |
| DELETE | `/api/items/:id` | Owner/Admin | Delete listing |
| POST | `/api/claims` | Logged in | Submit claim |
| GET | `/api/claims/mine` | Logged in | My claims |
| GET | `/api/claims` | Admin | All claims |
| PATCH | `/api/claims/:id` | Admin | Approve/reject claim |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |

For protected endpoints add this header:
`Authorization: Bearer YOUR_TOKEN`

## Postman quick test
1. `POST http://localhost:5000/api/auth/register` with JSON:
   ```json
   {"name":"Test Student","studentId":"STU1001","email":"student@example.com","password":"Student123"}
   ```
2. Copy the returned token.
3. Use the token as a Bearer Token in Postman.
4. Create a report with `POST /api/items` using Body → form-data and keys `type`, `name`, `category`, `description`, `location`, `date`; optionally add an `image` file.
5. Search using `GET /api/items?type=Found&category=Electronics`.

## GitHub
From the project root:
```powershell
git init
git add .
git commit -m "Complete CampusFind lost and found portal"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```
Add a `.gitignore` before pushing:
- `backend/node_modules/`
- `backend/.env`
- `backend/uploads/`

## Important project notes
- The app is a working development project, but production deployment still needs HTTPS, secure secrets, managed image storage, rate limiting, input validation, backups and a deployment-specific MongoDB configuration.
- The admin account credentials are configured by the project owner in `.env`; do not use the sample password for a public deployment.
- The portal is branded for Sai University; confirm any official university branding, policies and approved hosting requirements with your instructor.
