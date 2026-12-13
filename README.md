# TrackHub

Full-stack competitive programming contest aggregator and solution tracker supporting LeetCode, Codeforces, and CodeChef, with user bookmarking, countdown calendars, Codeforces problem filtering, and optional YouTube solution synchronization.

- **Hosting Status**: Retired / Permanently Offline (no live frontend or backend deployments; run locally for development or reference)
- **Repository Status**: Public (hardened authentication, fail-fast secret validation, and localhost-first configuration)

## Table of Contents

- [Architecture](#architecture)
- [Features](#features)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Configuration and Environment Variables](#configuration-and-environment-variables)
- [Build, Run, and Lint](#build-run-and-lint)
- [API Reference](#api-reference)
- [License](#license)

---

## Architecture

TrackHub pairs a Vite + React + TypeScript client (`client/`) with an Express + Mongoose backend (`server/`). Scheduled `node-cron` jobs fetch upcoming and past contests across Codeforces, LeetCode, and CodeChef, and optionally match solution videos from configured YouTube playlists when `YOUTUBE_API_KEY` is provided.

```mermaid
flowchart LR
    Client["React + TypeScript SPA (client/)"] -->|"/api/* (JWT Bearer / Cookie)"| Server["Express API (server/)"]
    Server -->|"protect + requireAdmin"| Routes["Auth & Contest Routers"]
    Routes -->|"Mongoose ODM"| Mongo[("MongoDB")]
    Cron["node-cron Scheduler"] -->|"00:00 & 12:00 UTC Sync"| Platforms["Codeforces, LeetCode, CodeChef APIs"]
    Cron -->|"Optional Sync"| YouTube["YouTube Data API v3"]
    Platforms --> Mongo
    YouTube --> Mongo
```

---

## Features

- **Multi-Platform Contest Aggregation**: Synchronizes contest schedules and links from LeetCode, Codeforces, and CodeChef.
- **Calendar and Upcoming List Views**: Browse monthly, weekly, daily, and agenda views or switch to an upcoming countdown card grid with platform and search filtering.
- **Codeforces Problem Explorer**: Filter Codeforces problemsets by rating range, contest type, problem index, tags, and local browser-persisted solved status.
- **Personal Bookmarks**: Save favorite contests per authenticated account and filter by status (`all`, `upcoming`, `ongoing`, `ended`) or platform.
- **YouTube Solution Matching**: Matches post-contest solution videos from official playlists via `YOUTUBE_API_KEY` (gracefully skipped when unconfigured) and provides an admin-restricted `SolutionManagementPage` for manual updates.
- **Theme Support**: Light and dark mode switching via `next-themes` and Zustand global state.

---

## Screenshots

| Screen | Preview |
| :--- | :--- |
| **Home Landing** | ![TrackHub Home](docs/images/home.png) |
| **Contest Calendar** | ![Contest Calendar](docs/images/contest-calendar.png) |
| **Upcoming Contests List** | ![Upcoming Contests List](docs/images/contest-upcoming-list.png) |
| **Codeforces Problems Explorer** | ![Codeforces Problems Explorer](docs/images/problems.png) |
| **Bookmarked Contests** | ![Bookmarked Contests](docs/images/bookmarks.png) |
| **Admin Solution Management** | ![Admin Solution Management](docs/images/solution-management.png) |

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| Frontend (`client/`) | React 19, TypeScript, Vite 6, Tailwind CSS, NextUI, FullCalendar, React Big Calendar, Zustand, Axios, Sonner |
| Backend (`server/`) | Node.js, Express 4, TypeScript 5.8+, Mongoose 9, `jsonwebtoken`, `bcryptjs`, `node-cron` 4, `googleapis`, Winston |

---

## Prerequisites

- **Node.js**: Version `20.0.0` or higher (verified on `v24.21.0`).
- **npm**: Version `10+`.
- **MongoDB**: Local MongoDB server or MongoDB Atlas cluster.
- **YouTube Data API v3 Key** (optional): Only required for automated playlist solution synchronization.

---

## Configuration and Environment Variables

Copy the templates before running locally:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Server Environment (`server/.env`)

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Optional | `development` | Runtime environment (`development` or `production`). |
| `PORT` | Optional | `3000` | Express server port. |
| `MONGODB_URI` | Yes | - | MongoDB connection string (validated at startup). |
| `JWT_SECRET` | Yes | - | Cryptographic secret for signing and verifying JWT tokens (validated at startup). |
| `CLIENT_URL` | Optional | `http://localhost:5173` | Allowed CORS origin. |
| `SERVER_URL` | Optional | `""` | Public server URL; enables keep-alive pings only when `NODE_ENV=production` and set. |
| `YOUTUBE_API_KEY` | Optional | `""` | YouTube Data API v3 key; solution playlist sync skips cleanly if omitted. |
| `ADMIN_EMAILS` | Optional | `""` | Comma-separated admin emails permitted to run contest/solution mutation endpoints. |

### Client Environment (`client/.env`)

| Variable | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `VITE_SERVER_URL` | Optional | `http://localhost:3000` | Backend base URL used by Vite `/api` proxy and `client/src/config.ts`. |
| `VITE_API_URL` | Optional | `${VITE_SERVER_URL}/api` | Explicit API base URL override. |

---

## Build, Run, and Lint

Install all dependencies from the repository root:

```bash
npm run install:all
```

Run development servers locally (`server/` on `http://localhost:3000`, `client/` on `http://localhost:5173`):

```bash
npm run dev
```

Build both workspaces and lint the frontend:

```bash
npm run build:server
npm run build:client
cd client && npm run lint
```

---

## API Reference

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Registers a new user and issues a signed JWT. |
| `POST` | `/api/auth/login` | Public | Authenticates user credentials and issues a signed JWT. |
| `GET` | `/api/auth/me` | `protect` | Returns current authenticated user metadata and `isAdmin` status. |
| `POST` | `/api/auth/logout` | Public | Client-side token sign-out acknowledgment. |

### Contests and Solutions (`/api/contests`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/contests/get-contests` | `protect` | Lists contests filtered by date range with user bookmark state. |
| `GET` | `/api/contests/get-upcoming-contests` | `protect` | Lists upcoming contests across platforms. |
| `GET` | `/api/contests/get-bookmarked-contests` | `protect` | Lists contests bookmarked by the authenticated user. |
| `POST` | `/api/contests/bookmarkContest` | `protect` | Adds or removes a contest bookmark for the current user. |
| `POST` | `/api/contests/update/all` | `protect` + `requireAdmin` | Triggers manual contest sync across all platforms. |
| `POST` | `/api/contests/update/:platform` | `protect` + `requireAdmin` | Triggers manual sync for `leetcode`, `codechef`, or `codeforces`. |
| `GET` | `/api/contests/solutions/missing` | `protect` + `requireAdmin` | Lists past contests missing a YouTube solution URL. |
| `POST` | `/api/contests/solutions/update` | `protect` + `requireAdmin` | Sets a validated YouTube solution URL on a contest. |
| `POST` | `/api/contests/solutions/update-all` | `protect` + `requireAdmin` | Matches YouTube playlist videos to contests. |
| `DELETE` | `/api/contests/delete-all` | `protect` + `requireAdmin` | Clears all stored contests (maintenance only). |

---

## License

## License

MIT License — see [LICENSE](LICENSE). Maintained by [Devendra Suryavanshi](https://github.com/itsdewendra).
