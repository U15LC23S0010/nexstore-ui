NexStore – Warehouse Management System

"NexStore Logo" (public/nexstore-logo.png)

NexStore is a full-stack warehouse management application for handling warehouse locations, pallet operations, user access, shuttle information, and occupancy tracking.

Technology Stack

- Frontend: React, TypeScript, Vite, React Router, Axios, Recharts, Lucide React
- Backend: Python, Django REST Framework, SQLite, PostgreSQL, JWT authentication

Features

- Interactive 5 × 5 warehouse grid.
- A1 reserved as the transfer point.
- Free and occupied location indicators.
- Pallet loading, unloading, and detail viewing.
- Admin, Auditor, and Technician roles.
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

1. Clone the repository

git clone YOUR_FRONTEND_REPOSITORY_URL
cd nexstore-ui

2. Install dependencies

npm install

3. Configure the backend URL

Create a ".env" file in the project root:

VITE_API_BASE_URL=http://127.0.0.1:8000/api

4. Start the frontend

npm start

Open "http://localhost:5173" in your browser.

Available Commands

Command| Purpose
"npm start"| Start development server
"npm run dev"| Start Vite server
"npm run build"| Create production build
"npm run preview"| Preview production build
"npm run lint"| Run ESLint
"npm test"| Run Playwright tests

Testing

NexStore uses Playwright with Chromium for end-to-end testing.

Install Chromium:

npx playwright install chromium

Make sure both frontend and backend servers are running before executing tests.

Demo credentials are configured through these environment variables:

- "EVAL_ADMIN_USERNAME"
- "EVAL_ADMIN_PASSWORD"
- "EVAL_AUDITOR_USERNAME"
- "EVAL_AUDITOR_PASSWORD"
- "EVAL_TECHNICIAN_USERNAME"
- "EVAL_TECHNICIAN_PASSWORD"

The Playwright configuration supports the following environment variables:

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

Latest Local Test Results

- Passed: 5
- Failed: 0
- Skipped: 0

User Roles

Role| Access
Admin| Full access and user management
Auditor| Read-only warehouse and dashboard access
Technician| Pallet loading and unloading

Permissions are checked by the backend as well as the frontend.

Backend Integration

The frontend connects to the separate Django REST Framework backend using Axios.

The backend handles authentication, warehouse operations, user management, shuttle information, and dashboard data.

Documentation

- "README.md" – Setup and usage.
- "DESIGN.md" – System design and architecture.
- "AI_USAGE.md" – AI assistance and verification details.

Deployment

The frontend is prepared for Vercel deployment, with the backend hosted separately. The hosted URLs will be added after deployment.

Known Limitations

- Shuttle operations are simulated; no physical hardware integration.
- Warehouse locations are predefined.
- The previous six days use reproducible sample occupancy records, while today's occupancy is based on actual stored pallets.
- SQLite is used locally, while PostgreSQL is used for hosted deployment.