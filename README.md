NexStore – Warehouse Management System

NexStore is a full-stack warehouse management application for managing warehouse locations, pallet operations, user access, shuttle information, and occupancy tracking.

Technology Stack

- Frontend: React, TypeScript, Vite, React Router, Axios, Recharts, Lucide React
- Backend: Python, Django REST Framework
- Database: SQLite (local development), PostgreSQL (hosted deployment)
- Authentication: JWT

Features

- Interactive 5 × 5 warehouse grid.
- A1 reserved as the transfer point.
- Free and occupied location indicators.
- Pallet loading, unloading, and detail viewing.
- Role-based access for Admin, Auditor, and Technician.
- User creation, deactivation, and password reset.
- Shuttle status and battery information.
- Dashboard with occupancy summary and seven-day history.
- Automatic data refresh and responsive interface.

Project Structure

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

Prerequisites

- Node.js 24.13.0
- npm 11.6.2
- Running NexStore backend API

Local Setup

1. Clone the frontend repository

git clone https://github.com/U15LC23S0010/nexstore-ui.git
cd nexstore-ui

2. Install dependencies

npm install

3. Configure the backend URL

Create a ".env" file in the project root:

VITE_API_BASE_URL=http://127.0.0.1:8000/api

4. Start the frontend

npm run dev

Open "http://localhost:5173" in your browser.

Backend Setup

NexStore uses a separate Django REST Framework backend.

Clone the backend repository:

git clone https://github.com/U15LC23S0010/nexstore-api.git
cd nexstore-api

Follow the backend repository instructions for installing dependencies, configuring environment variables, setting up the database, applying migrations, and starting the API server.

Backend repository: https://github.com/U15LC23S0010/nexstore-api

Configure the frontend ".env" file with the appropriate backend API URL.

Available Commands

Command| Purpose
"npm install"| Install dependencies
"npm run dev"| Start development server
"npm start"| Start application using the configured start script
"npm run build"| Create production build
"npm run preview"| Preview production build
"npm run lint"| Run ESLint
"npm test"| Run Playwright tests

Testing

NexStore uses Playwright with Chromium for end-to-end testing.

Install Chromium:

npx playwright install chromium

Ensure the frontend and backend are running before executing tests locally.

Test Credentials Configuration

Demo account credentials are supplied through environment variables and are not stored in the repository.

EVAL_ADMIN_USERNAME
EVAL_ADMIN_PASSWORD
EVAL_AUDITOR_USERNAME
EVAL_AUDITOR_PASSWORD
EVAL_TECHNICIAN_USERNAME
EVAL_TECHNICIAN_PASSWORD

Playwright Configuration

The Playwright configuration supports:

- "UI_BASE_URL"
- "BASE_URL"
- "PLAYWRIGHT_BASE_URL"
- "PLAYWRIGHT_JSON_OUTPUT_FILE"

Test Coverage

- Admin login and warehouse access.
- Auditor read-only access.
- Technician access restrictions.
- Pallet loading and unloading.
- Admin user creation and deactivation.

Latest Test Results

- Passed: 5
- Failed: 0
- Skipped: 0

All five Playwright tests passed against the hosted application.

User Roles

Role| Access
Admin| Full access, including user management
Auditor| Read-only warehouse and dashboard access
Technician| Pallet loading and unloading

Permissions are enforced by the backend as well as the frontend.

Backend Integration

The frontend communicates with the Django REST Framework API using Axios.

The backend handles authentication, warehouse operations, user management, shuttle information, and dashboard data.

 Documentation

- [DESIGN.md](./DESIGN.md) – System design and architecture.
- [AI_USAGE.md](./AI_USAGE.md) – AI assistance and verification details.
- [Backend Repository](https://github.com/U15LC23S0010/nexstore-api) – Backend installation, configuration, and API setup instructions.

Deployment

- Frontend: https://nexstore-ui.vercel.app/
- Backend API: https://nexstore-api-pi.vercel.app/api
- Backend Health Check: https://nexstore-api-pi.vercel.app/health/

Known Limitations

- No physical shuttle hardware integration.
- Warehouse locations are predefined.
- The previous six days use reproducible sample occupancy records, while today's occupancy is based on actual stored pallets.
- SQLite is used locally, while PostgreSQL is used for hosted deployment.


