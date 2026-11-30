![NexStore Logo](public/nexstore-logo.png)

# NexStore – Warehouse Management System

NexStore is a full-stack Warehouse Management System for managing warehouse locations, pallet loading and unloading, user roles, shuttle information, and occupancy analytics.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- React Router
- Axios
- Recharts
- Lucide React

### Backend
- Django REST Framework
- SQLite for local development and evaluation
- PostgreSQL for hosted deployment
- JWT authentication

## Features

- Interactive 5 × 5 warehouse grid.
- A1 reserved as the transfer point.
- Visual indicators for free and occupied locations.
- Pallet loading and unloading.
- Pallet details including barcode, product name, and quantity.
- Role-based access for Admin, Auditor, and Technician.
- User creation, deactivation, and password reset.
- Shuttle status and battery information.
- Dashboard with occupancy summary and seven-day history.
- Automatic warehouse and dashboard data refresh.
- Responsive warehouse interface.

## Project Structure

```text
nexstore-ui/
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   └── warehouse.spec.ts
├── playwright.config.ts
├── package.json
└── README.md
```

## Prerequisites

- Node.js 24.13.0
- npm 11.6.2
- NexStore backend API running locally

## Local Setup

### 1. Clone the repository

```bash
git clone YOUR_FRONTEND_REPOSITORY_URL
cd nexstore-ui
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend API URL

The frontend supports the following environment variables:

- `VITE_API_BASE_URL`
- `API_BASE_URL`
- `REACT_APP_API_BASE_URL`

Create a `.env` file in the frontend root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The default API URL is:

`http://127.0.0.1:8000/api`

For deployment, configure the API URL to point to the hosted backend.

### 4. Start the frontend

```bash
npm start
```

Open:

`http://localhost:5173`

The frontend also supports custom host and port settings in Windows PowerShell:

```powershell
$env:HOST = "0.0.0.0"
$env:PORT = "5173"
npm start
```

## Available Scripts

| Command | Description |
|---|---|
| `npm start` | Start the frontend development server |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run Playwright tests |

## Automated Testing

NexStore uses Playwright for end-to-end browser testing with Chromium.

Install the browser:

```bash
npx playwright install chromium
```

The frontend and backend servers must already be running before executing tests. Playwright does not start either server automatically.

### Test credentials

The tests read demo credentials from environment variables:

- `EVAL_ADMIN_USERNAME`
- `EVAL_ADMIN_PASSWORD`
- `EVAL_AUDITOR_USERNAME`
- `EVAL_AUDITOR_PASSWORD`
- `EVAL_TECHNICIAN_USERNAME`
- `EVAL_TECHNICIAN_PASSWORD`

Configure these variables using the same demo credentials initialized by the backend seed command.

### Run tests

```bash
npm test
```

### Test coverage

The five end-to-end tests cover:

- Administrator login and warehouse access.
- Auditor read-only permissions.
- Technician access restrictions.
- Technician pallet loading and unloading.
- Administrator user creation and deactivation.

### Test results

Latest local test execution:

- 5 passed
- 0 failed
- 0 skipped

### Test configuration

The Playwright configuration supports:

- `UI_BASE_URL`, `BASE_URL`, or `PLAYWRIGHT_BASE_URL` to configure the frontend test URL.
- `PLAYWRIGHT_JSON_OUTPUT_FILE` to configure the JSON report location.

Default frontend test URL:

`http://localhost:5173`

Default JSON report:

`test-results/results.json`

Test reports are generated locally and excluded from Git.

## User Roles

| Role | Access |
|---|---|
| Admin | Full access, including user management |
| Auditor | Read-only warehouse and dashboard access |
| Technician | Warehouse pallet loading and unloading |

Role restrictions are enforced by the backend API as well as the frontend.

## Backend Integration

The frontend communicates with the NexStore Django REST Framework API using Axios.

The backend provides:

- JWT authentication.
- Warehouse and pallet management.
- User management.
- Shuttle information.
- Dashboard statistics and history.

## Documentation

- [README.md](README.md) – Project setup and usage.
- [DESIGN.md](DESIGN.md) – Architecture, data model, workflows, permissions, and design decisions.
- [AI_USAGE.md](AI_USAGE.md) – AI tools used, assistance received, verification, and corrections.

## Deployment

The frontend is intended for deployment on Vercel. The backend API is maintained as a separate project.

Hosted frontend and backend URLs will be added after deployment.

## Known Limitations

- Shuttle operations are simulated; no physical hardware integration is included.
- The warehouse uses predefined locations and sample occupancy history.
- Local evaluation uses SQLite, while hosted deployment can use PostgreSQL.