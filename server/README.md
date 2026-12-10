# TaskFlow Server (Node.js + Express + MongoDB + Socket.io)

Backend API and real-time WebSocket server for **TaskFlow**, built with **Node.js (ESM)**, **Express**, **MongoDB (Mongoose)**, **Socket.io**, **Zod**, and **Pino**.

## Prerequisites

- **Node.js** `>= 20` (v22 recommended)
- **MongoDB Atlas** cluster (or local MongoDB instance)

## Environment Setup

1. Copy `.env.example` to `.env` (already created for local dev):
   ```bash
   cp .env.example .env
   ```
2. Update `.env` with your **MongoDB Atlas** connection string and strong JWT secrets:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority
   CLIENT_URL=http://localhost:5173
   JWT_ACCESS_SECRET=your_long_random_access_secret_min_16_chars
   JWT_REFRESH_SECRET=your_long_random_refresh_secret_min_16_chars
   JWT_ACCESS_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   COOKIE_SECURE=false
   ```

> **MongoDB Atlas Note:** Ensure your IP (or `0.0.0.0/0` for dynamic cloud hosts) is allowed under **Network Access** in MongoDB Atlas.

## Running Locally

```bash
# Install dependencies
npm install

# Run in development mode (with nodemon & pino-pretty)
npm run dev

# Run in production mode
npm start
```

Server starts on `http://localhost:5000` by default.

## Available Endpoints

- `GET /api/v1/health` — Health check
- `POST /api/v1/auth/register` — Register user & set `HttpOnly` refresh cookie
- `POST /api/v1/auth/login` — Login & set `HttpOnly` refresh cookie
- `POST /api/v1/auth/refresh` — Rotate refresh token & issue new access token
- `POST /api/v1/auth/logout` — Revoke current refresh token & clear cookie
- `GET /api/v1/auth/me` — Get current authenticated user (requires `Bearer <accessToken>`)

## Production Deployment (Render / Railway / Fly.io)

- Set **Root Directory** to `server`.
- Set **Build Command** to `npm install` and **Start Command** to `npm start`.
- Set `NODE_ENV=production`, `COOKIE_SECURE=true`, and `CLIENT_URL=https://your-frontend-domain.vercel.app` (no trailing slash).
- `app.set('trust proxy', 1)` is already enabled in `src/app.js` for reverse proxy compatibility.
