NexStore – System Design

1. Architecture Overview

NexStore is a warehouse management application with a separate frontend and backend. The frontend handles the user interface, while the backend manages application logic, authentication, permissions, and database operations.

Technology Stack

- Frontend: React, TypeScript, Vite
- Backend: Python, Django, Django REST Framework
- Database: SQLite (local development), PostgreSQL (hosted deployment)
- Authentication: JWT
- API Communication: REST APIs using Axios
- Testing: Playwright with Chromium

2. Application Structure

The frontend is organised into reusable components, pages, and API services.

- "components/" – Shared layout and navigation.
- "pages/" – Authentication, dashboard, warehouse, shuttle, and user management pages.
- "services/" – API communication and TypeScript interfaces.

The backend contains four Django applications:

- "accounts" – Users, authentication, and roles.
- "warehouse" – Locations, pallets, loading, and unloading.
- "shuttle" – Shuttle information.
- "dashboard" – Occupancy summary and history.

3. Warehouse Design

The warehouse uses a 5 × 5 grid with 25 positions.

- Columns: A–E
- Rows: 1–5
- A1 is reserved as the transfer point.
- The remaining 24 locations are used for storage.
- Each storage location can hold one pallet at a time.

Location Indicators

- Green – Free
- Red – Occupied
- Blue – Transfer point

Selecting an occupied location displays its pallet details.

4. Database Design

Django models and migrations manage the application's data.

The main models are:

- User: Account details, role, and active status.
- Location: Warehouse location code, row, column, and transfer point status.
- Pallet: Pallet number, barcode, product, quantity, assigned location, and status.
- Shuttle: Shuttle identifier, status, and battery percentage.
- OccupancySnapshot: Daily occupied and free location counts.

Pallet numbers, barcodes, and location codes are unique. A pallet has a one-to-one relationship with its assigned location.

5. Role-Based Access Control

NexStore supports three roles:

Role| Permissions
Admin| Warehouse operations, dashboard, shuttle, and user management
Auditor| View warehouse, pallet details, dashboard, and shuttle
Technician| View warehouse, load/unload pallets, and view shuttle

The backend enforces permissions through API-level checks. The frontend also restricts access to pages based on user roles.

6. Authentication

JWT authentication is implemented using Django REST Framework Simple JWT.

Users log in through the backend and receive access and refresh tokens. The frontend stores authentication information in local storage, and Axios attaches the access token to protected API requests. Protected routes restrict access to authenticated users.

7. Warehouse Operations

Loading: An Admin or Technician enters pallet details and selects a storage location. The backend validates the information, checks for duplicates and location availability, and saves the pallet.

Unloading: The user selects an occupied location and confirms the operation. The pallet status changes to "UNLOADED", and its assigned location is cleared.

A1 is used as a simulated transfer point. No physical shuttle integration or separate intermediate transfer state is implemented.

8. Dashboard

The dashboard is available to Admin and Auditor roles. It displays total, occupied, and free storage locations along with seven-day occupancy history.

Since A1 is reserved, occupancy is calculated using 24 storage locations.

Free locations = 24 - Occupied locations

The previous six days contain reproducible sample occupancy records. Today's occupancy is calculated from the actual stored pallet data when the history seed command runs.

9. Automatic Data Refresh

The frontend periodically fetches updated information:

- Warehouse locations: Every 3 seconds.
- Shuttle status: Every 5 seconds.
- Dashboard data: Every 5 seconds.

The application uses API polling instead of WebSockets.

10. Validation and Error Handling

Backend validation checks required fields, positive quantities, duplicate pallet numbers and barcodes, valid storage locations, and user permissions.

Loading and unloading operations use database transactions to maintain data consistency. Invalid requests return API errors without silently modifying warehouse data.

11. Technical Decisions

- React and TypeScript provide the frontend.
- Django REST Framework handles backend APIs and permissions.
- SQLite supports local development.
- PostgreSQL is used for hosted deployment.
- JWT handles authentication.
- Polling keeps warehouse information updated.
- Playwright tests important browser workflows.

12. Testing

Playwright with Chromium is used for end-to-end testing.

The test suite covers:

- Admin login and warehouse access.
- Auditor read-only permissions.
- Technician access restrictions.
- Technician pallet loading and unloading.
- Admin user creation and deactivation.

Latest Test Results

Local test run:

- Passed: 5
- Failed: 0
- Skipped: 0

Hosted test run:

- Passed: 5
- Failed: 0
- Skipped: 0

All five Playwright tests passed against the hosted application.

13. Current Scope and Limitations

- Shuttle information is displayed without physical shuttle integration.
- A1 is a designated transfer point. Pallet transfers complete immediately without a separate intermediate transfer state.
- Occupancy history includes sample records.
- Data updates use polling instead of WebSockets.
- The warehouse uses a predefined 5 × 5 layout.
- SQLite is used locally, and PostgreSQL is used for hosted deployment.
