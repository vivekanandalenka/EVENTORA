# EVENTORA — Event Discovery & Booking

A React + Vite frontend with an Express + MongoDB backend.

## 1. Install requirements

- Node.js (use a current LTS version)
- MongoDB (local service or MongoDB Atlas)
- Gmail App Password if email OTP is enabled

## 2. Configure the backend

Open a terminal in `server`:

```powershell
cd server
Copy-Item .env.example .env
```

Edit `server/.env` and set your MongoDB connection string, a strong `JWT_SECRET`, and email credentials. Never commit `.env`.

Then install and start:

```powershell
npm install
npm run dev
```

The API starts on `http://localhost:5000`.

## 3. Configure the frontend

Open a second terminal:

```powershell
cd client/Eventora
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## 4. Optional demo data

Only for a fresh/test database:

```powershell
cd server
npm run seed
```

**Warning:** the seed script deletes existing users, events, and bookings in the selected database before inserting demo records. Do not run it against production or data you need to keep.

Demo accounts after seeding:
- Admin: `admin@eventora.com`
- User: `user@eventora.com`
- Password: `password123`

Change/remove these demo credentials before deploying publicly.

## Project folders

- `client/Eventora/src` — React pages, components, styles, API helper
- `server/models` — MongoDB schemas
- `server/controllers` — API business logic
- `server/routes` — Express endpoints
- `server/middleware` — JWT/admin authorization
