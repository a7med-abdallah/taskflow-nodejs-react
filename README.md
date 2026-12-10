# TaskFlow (Node.js + Express + MongoDB + React + TypeScript)

Real-time project management and team collaboration platform built as a decoupled monorepo (`server/` + `client/`).

## Project Structure

```text
taskflow/
├── .github/workflows/ci.yml   # GitHub Actions CI (server syntax + client build)
├── client/                    # React + TypeScript + Vite + Tailwind v4
└── server/                    # Node.js (ESM) + Express + MongoDB + Socket.io
```

## Quick Start

Run the backend and frontend in two separate terminals:

**1. Start the Backend:**
```bash
cd server
npm install
# Configure MONGODB_URI in server/.env
npm run dev
```

**2. Start the Frontend:**
```bash
cd client
npm install
npm run dev
```

For detailed environment variables and deployment instructions, see:
- [server/README.md](./server/README.md)
- [client/README.md](./client/README.md)
