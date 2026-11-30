import { Navigate, Outlet } from "react-router-dom";

interface CurrentUser {
  role?: string;
}

export default function DashboardRoute() {
  const token = localStorage.getItem("access_token");
  const storedUser = localStorage.getItem("user");

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />;
  }

  let user: CurrentUser;

  try {
    user = JSON.parse(storedUser) as CurrentUser;
  } catch {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "ADMIN" && user.role !== "AUDITOR") {
    return <Navigate to="/warehouse" replace />;
  }

  return <Outlet />;
}