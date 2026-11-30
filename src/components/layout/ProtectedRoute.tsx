import { Navigate, Outlet } from "react-router-dom";

interface CurrentUser {
  username?: string;
  role?: string;
}

export default function ProtectedRoute() {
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

  const validRoles = ["ADMIN", "AUDITOR", "TECHNICIAN"];

  if (!user.role || !validRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}