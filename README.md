# Loadzy Backend

Node.js + Express + MongoDB backend for the Loadzy transport management frontend.

## Features

- Role based accounts: admin, operator, driver
- Separate Mongo collections for admins, operators, and drivers
- JWT login/signup
- Profile and photo upload APIs
- Trip creation, assignment, status, and GPS location updates
- Vehicle status search
- Real-time help desk chat with Socket.IO
- Google Maps route links generated from pickup and drop addresses

## Setup

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

Backend runs on `http://localhost:5000`.

Demo users after seeding:

- Admin: `admin` / `admin123`
- Operator: `operator` / `operator123`
- Driver: `driver` / `driver123`

## API Groups

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/profile`
- `POST /api/auth/profile/photo`
- `GET /api/users/drivers`
- `GET /api/users/operators`
- `POST /api/trips`
- `GET /api/trips`
- `PATCH /api/trips/:id/assign`
- `PATCH /api/trips/:id/status`
- `POST /api/trips/:id/location`
- `GET /api/vehicles`
- `POST /api/vehicles`
- `GET /api/chat/messages`
- `POST /api/chat/messages`

Send `Authorization: Bearer <token>` for protected routes.
