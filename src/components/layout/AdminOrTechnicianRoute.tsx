import { Navigate, Outlet } from "react-router-dom";

export default function AdminOrTechnicianRoute() {
  const token = localStorage.getItem("access_token");

  const canAccess = (() => {
    try {
      const user = JSON.parse(
        localStorage.getItem("user") || "{}"
      ) as { role?: string };

      return ["ADMIN", "TECHNICIAN"].includes(user.role || "");
    } catch {
      return false;
    }
  })();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccess) {
    return <Navigate to="/warehouse" replace />;
  }

  return <Outlet />;
}