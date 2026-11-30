import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Warehouse,
  Truck,
  Users,
  LogOut,
} from "lucide-react";
import "./Navbar.css";

interface CurrentUser {
  id?: number;
  username?: string;
  role?: string;
}

export default function Navbar() {
  const navigate = useNavigate();

  let user: CurrentUser = {};

  try {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      user = JSON.parse(storedUser) as CurrentUser;
    }
  } catch {
    user = {};
  }

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const navItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
      show: ["ADMIN", "AUDITOR"].includes(user.role || ""),
    },
    {
      label: "Warehouse",
      path: "/warehouse",
      icon: Warehouse,
      show: true,
    },
    {
      label: "Shuttle",
      path: "/shuttle",
      icon: Truck,
      show: true,
    },
    {
      label: "User Management",
      path: "/users",
      icon: Users,
      show: user.role === "ADMIN",
    },
  ];

  return (
    <aside className="sidebar">
    <div className="sidebar-brand">
    <img
      className="sidebar-logo"
      src="/nexstore-logo.png"
      alt="NexStore"
  />
    </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/warehouse"}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} strokeWidth={1.9} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="user-avatar">
            {(user.username || "U").charAt(0).toUpperCase()}
          </div>

          <div className="user-info">
            <strong>{user.username || "User"}</strong>
            <span>{user.role || "Member"}</span>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}