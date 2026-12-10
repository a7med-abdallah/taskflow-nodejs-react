# TaskFlow Client (React + TypeScript + Vite)

Frontend web application for **TaskFlow**, built with **React**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Zustand**, **TanStack React Query**, **Axios**, and **Socket.io Client**.

## Prerequisites

- **Node.js** `>= 20` (v22 recommended)
- Running instance of the TaskFlow backend (`../server`)

## Environment Setup

1. Check `.env` (already configured for local development) or copy from `.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   VITE_SOCKET_URL=http://localhost:5000
   ```

## Running Locally

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

Client runs on `http://localhost:5173`.

## Scripts

- `npm run dev` — Start development server with HMR
- `npm run build` — Type-check (`tsc -b`) and build production bundle into `dist/`
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build locally

## Production Deployment (Vercel / Netlify)

- Set **Root Directory** to `client`.
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- Set `VITE_API_URL` and `VITE_SOCKET_URL` in your hosting provider's environment variables before building.
- `vercel.json` is included to rewrite all routes to `/index.html` for React Router SPA support.
