# NexStore – System Design

## 1. Architecture Overview

NexStore follows a client-server architecture with a separate frontend and backend.

### Technology Stack

- Frontend: React, TypeScript, and Vite.
- Backend: Python, Django, and Django REST Framework.
- Database: SQLite for local development and evaluation; PostgreSQL for hosted deployment.
- Authentication: JSON Web Token (JWT).
- API communication: REST APIs using Axios.
- End-to-end testing: Playwright with Chromium.

The frontend communicates with the backend through REST API endpoints. The backend handles authentication, authorization, business logic, validation, and database operations.

## 2. Application Structure

### Frontend

The frontend is organized into reusable components, pages, and API service modules.

- `components/` – Shared layout and navigation components.
- `pages/auth/` – Login page.
- `pages/dashboard/` – Warehouse occupancy dashboard.
- `pages/warehouse/` – Warehouse map and pallet operations.
- `pages/shuttle/` – Shuttle status information.
- `pages/users/` – User management.
- `services/` – API communication and TypeScript interfaces.

### Backend

The Django backend is divided into four applications:

- `accounts` – User accounts, roles, authentication, and user management.
- `warehouse` – Warehouse locations, pallets, and pallet operations.
- `shuttle` – Shuttle information.
- `dashboard` – Occupancy summary and historical data.

Each application maintains its own models, serializers, views, and related business logic.

## 3. Warehouse Design

The warehouse contains a 5 × 5 grid with 25 locations.

- Columns: A, B, C, D, E.
- Rows: 1, 2, 3, 4, 5.
- A1 is reserved as the transfer point.
- The remaining 24 locations are available for storage.
- Each storage location can contain at most one stored pallet.

### Location Indicators

- Green: Free.
- Red: Occupied.
- Blue: Transfer point.

Location codes and text labels are displayed alongside colors so that warehouse status does not depend only on color.

Selecting an occupied location displays its pallet information.

## 4. Database Design

The application uses Django models and migrations to manage persistent data.

### User

Stores account information and role assignments.

Important fields:

- Username.
- Password (hashed).
- First name.
- Last name.
- Email.
- Role.
- Active status.

### Location

Stores warehouse grid information.

Important fields:

- Location code.
- Row.
- Column.
- Transfer point indicator.

Location codes are unique.

### Pallet

Stores pallet and inventory information.

Important fields:

- Pallet number.
- Barcode.
- Product name.
- Quantity.
- Assigned location.
- Status.
- Creation and update timestamps.

Pallet numbers and barcodes are unique. A pallet has a one-to-one relationship with its assigned location. The location can be empty for an unloaded pallet.

The location relationship protects occupied locations from being deleted while they are referenced by pallets.

### Shuttle

Stores shuttle information.

Important fields:

- Identifier.
- Status.
- Battery percentage.

The application initializes a shuttle record identified as `SHUTTLE-01`.

### OccupancySnapshot

Stores historical warehouse occupancy information used by the dashboard.

Important fields:

- Date.
- Occupied location count.
- Free location count.

Each snapshot represents the occupancy recorded for a particular date.

## 5. Role-Based Access Control

Three roles are supported.

### Admin

- View warehouse and dashboard.
- Load and unload pallets.
- View shuttle information.
- Create users.
- Deactivate users.
- Reset user passwords.

### Auditor

- View warehouse locations.
- Inspect pallet details.
- View dashboard and shuttle information.
- Cannot perform warehouse modifications or user management.

### Technician

- View warehouse locations.
- Load pallets.
- Unload pallets.
- View shuttle information.
- Cannot access the dashboard or user management.

Permissions are enforced at the backend API level. Frontend route and navigation restrictions provide an additional layer of access control.

## 6. Authentication

JWT authentication is implemented using Django REST Framework Simple JWT.

- Users authenticate through the token endpoint.
- Access and refresh tokens are issued.
- The frontend stores authentication information in local storage.
- Axios attaches the access token to protected API requests.
- Expired access tokens can be refreshed using the refresh token.
- Protected frontend routes require an authenticated user.
- Role-based route restrictions control access to specific frontend sections.

Backend permissions remain the primary security enforcement mechanism.

## 7. Warehouse Operations

### Loading a Pallet

1. An Admin or Technician opens the load form.
2. The application collects pallet number, barcode, product name, quantity, and destination.
3. The frontend submits the information to the backend.
4. The backend validates required fields and input values.
5. The backend checks for duplicate pallet numbers and barcodes.
6. The destination must exist, must not be A1, and must not already contain a stored pallet.
7. The pallet is created and assigned to the selected destination.

The loading operation uses a database transaction to keep the operation consistent if an error occurs.

### A1 Transfer Point

A1 represents the transfer point used in the warehouse workflow.

The application simulates pallet movement through this point. The operation is processed immediately without physical shuttle integration or a separately persisted intermediate transfer state.

### Unloading a Pallet

1. An Admin or Technician selects an occupied location.
2. The application displays pallet details.
3. The user confirms the unload operation.
4. The backend updates the pallet status to `UNLOADED`.
5. The pallet's assigned location is cleared.
6. The storage location becomes available again.

The unload operation also uses a database transaction.

## 8. Dashboard

The dashboard is available to Admin and Auditor roles.

It displays:

- Total storage locations.
- Occupied locations.
- Free locations.
- Seven-day occupancy history.

The warehouse has 24 storage locations because A1 is reserved for transfers.

Occupancy is calculated using stored pallets assigned to non-transfer locations.

Free locations are calculated as:

`Free locations = 24 - Occupied locations`

Historical snapshots are stored in the database. Sample historical records are generated for demonstration, while the current day's snapshot is calculated from the stored pallet data when the history seed command runs.

## 9. Automatic Data Refresh

The frontend periodically requests updated information from the backend.

- Warehouse locations: every 3 seconds.
- Shuttle status: every 5 seconds.
- Dashboard data: every 5 seconds.

This allows changes made by another user session to appear without manually refreshing the page.

The application uses periodic polling instead of WebSockets.

## 10. Validation and Failure Handling

Backend validation protects data integrity independently of frontend validation.

Important checks include:

- Required pallet fields must be provided.
- Text inputs are trimmed and validated.
- Quantity must be a positive integer.
- Duplicate pallet numbers and barcodes are rejected.
- A1 cannot be selected as a storage destination.
- An occupied destination cannot receive another pallet.
- Only authorized roles can perform warehouse modifications.
- Unloading requires a valid stored pallet.

Invalid operations return API errors rather than silently modifying warehouse data.

Database transactions are used for pallet loading and unloading to prevent partially completed operations.

## 11. Technical Decisions

- SQLite supports simple local development and evaluation.
- PostgreSQL provides persistent hosted database storage.
- Django REST Framework provides structured REST endpoints.
- JWT provides token-based API authentication.
- Backend permissions protect operations independently of frontend visibility.
- Polling provides straightforward synchronization between multiple sessions.
- Playwright validates important browser workflows.

## 12. Testing

Playwright is used for browser-based end-to-end testing with Chromium.

The current test suite covers:

- Administrator login and warehouse access.
- Auditor read-only permissions.
- Technician access restrictions.
- Technician pallet loading and unloading.
- Administrator user creation and deactivation.

The latest local test execution completed with five passing tests.

## 13. Current Scope and Limitations

- Shuttle information is stored and displayed; no physical shuttle integration is included.
- Pallet movement through A1 is simulated without a separately persisted intermediate transfer state.
- Occupancy history includes illustrative sample records.
- Warehouse synchronization uses periodic polling rather than WebSockets.
- Local development and evaluation use SQLite; hosted deployment uses PostgreSQL.
- The application uses predefined warehouse locations rather than dynamically configurable warehouse layouts.