import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import Login from "./pages/auth/Login";
import Warehouse from "./pages/warehouse/Warehouse";
import ShuttleStatus from "./pages/shuttle/ShuttleStatus";
import DashboardPage from "./pages/dashboard/Dashboard";
import Users from "./pages/users/Users";

import Navbar from "./components/layout/Navbar";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import DashboardRoute from "./components/layout/DashboardRoute";
import AdminRoute from "./components/layout/AdminRoute";

import "./App.css";

function AppLayout() {
  return (
    <div className="app-layout">
      <Navbar />

      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            {/* Admin and Auditor Dashboard */}
            <Route element={<DashboardRoute />}>
              <Route
                path="/dashboard"
                element={<DashboardPage />}
              />
            </Route>

            {/* All authenticated users */}
            <Route
              path="/warehouse"
              element={<Warehouse />}
            />

            <Route
              path="/shuttle"
              element={<ShuttleStatus />}
            />

            {/* Admin only */}
            <Route element={<AdminRoute />}>
              <Route
                path="/users"
                element={<Users />}
              />
            </Route>

          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;