import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  getUsers,
  createUser,
  deactivateUser,
  resetUserPassword,
} from "../../services/users";
import type { CreateUserData } from "../../services/users";
import "./Users.css";

interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_active: boolean;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [loading, setLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [deactivatingId, setDeactivatingId] = useState<number | null>(null);
  const [resettingId, setResettingId] = useState<number | null>(null);

  let currentUser: { id?: number; role?: string } = {};

  try {
    currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    currentUser = {};
  }

  const [form, setForm] = useState<CreateUserData>({
    username: "",
    password: "",
    first_name: "",
    last_name: "",
    email: "",
    role: "TECHNICIAN",
  });

  const showMessage = (text: string, type: "success" | "error") => {
    setMessage(text);
    setMessageType(type);
  };

  const loadUsers = async (): Promise<boolean> => {
    try {
      const data = await getUsers();
      setUsers(data);
      setUsersError(false);
      return true;
    } catch {
      setUsersError(true);
      showMessage("Unable to refresh the user list.", "error");
      return false;
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
      setUsersLoading(true);
      setUsersError(false);

      try {
        const data = await getUsers();

        if (isMounted) {
          setUsers(data);
        }
      } catch {
        if (isMounted) {
          setUsersError(true);
          setMessageType("error");
          setMessage("Unable to load users.");
        }
      } finally {
        if (isMounted) {
          setUsersLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedUsername = form.username.trim();

    if (!trimmedUsername) {
      showMessage("Username is required.", "error");
      return;
    }

    if (!form.password.trim() || form.password.length < 8) {
      showMessage("Password must be at least 8 characters long.", "error");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await createUser({
        ...form,
        username: trimmedUsername,
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
      });

      showMessage("User created successfully.", "success");

      setForm({
        username: "",
        password: "",
        first_name: "",
        last_name: "",
        email: "",
        role: "TECHNICIAN",
      });

      setShowPassword(false);
      await loadUsers();
    } catch {
      showMessage("Unable to create user. Check the entered details.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (user: User) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${user.username}?`
    );

    if (!confirmed) return;

    setDeactivatingId(user.id);
    setMessage("");

    try {
      await deactivateUser(user.id);
      showMessage(`${user.username} deactivated successfully.`, "success");
      await loadUsers();
    } catch {
      showMessage("Unable to deactivate this user.", "error");
    } finally {
      setDeactivatingId(null);
    }
  };

  const openResetPassword = (user: User) => {
    setResetUser(user);
    setResetPassword("");
    setShowResetPassword(false);
  };

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!resetUser) return;

    if (resetPassword.trim().length < 8) {
      showMessage("Password must be at least 8 characters long.", "error");
      return;
    }

    setResettingId(resetUser.id);
    setMessage("");

    try {
      await resetUserPassword(resetUser.id, resetPassword);
      showMessage(
        `Password reset successfully for ${resetUser.username}.`,
        "success"
      );
      setResetUser(null);
      setResetPassword("");
    } catch {
      showMessage(
        "Unable to reset this user's password. Check the password requirements.",
        "error"
      );
    } finally {
      setResettingId(null);
    }
  };

  return (
    <main className="users-page">
      <header className="users-header">
        <span className="users-eyebrow">ADMINISTRATION</span>
        <h1>User Management</h1>
        <p>Create accounts, manage roles and control user access.</p>
      </header>

      {message && (
        <div
          className={`user-message ${messageType === "error" ? "error" : ""}`}
          role={messageType === "error" ? "alert" : "status"}
        >
          {message}
        </div>
      )}

      <section className="user-form-panel">
        <div className="user-section-heading">
          <h2>Create New User</h2>
          <p>Add a new account and assign its warehouse access role.</p>
        </div>

        <form onSubmit={handleSubmit} className="user-form">
          <div className="user-field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              placeholder="Enter username"
              value={form.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="user-field">
            <label htmlFor="password">Password</label>
            <div className="user-password-input">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                minLength={8}
                required
              />
              <button
                type="button"
                className="user-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="user-field">
            <label htmlFor="first_name">First name</label>
            <input
              id="first_name"
              name="first_name"
              placeholder="Enter first name"
              value={form.first_name}
              onChange={handleChange}
            />
          </div>

          <div className="user-field">
            <label htmlFor="last_name">Last name</label>
            <input
              id="last_name"
              name="last_name"
              placeholder="Enter last name"
              value={form.last_name}
              onChange={handleChange}
            />
          </div>

          <div className="user-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter email address"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="user-field">
            <label htmlFor="role">User role</label>
            <select
              id="role"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="ADMIN">Admin</option>
              <option value="AUDITOR">Auditor</option>
              <option value="TECHNICIAN">Technician</option>
            </select>
          </div>

          <div className="user-form-actions">
            <button
              type="submit"
              className="user-primary-button"
              disabled={loading}
            >
              {loading ? "Creating..." : "Create User"}
            </button>
          </div>
        </form>
      </section>

      {resetUser && (
        <section className="user-form-panel">
          <div className="user-section-heading">
            <h2>Reset Password</h2>
            <p>Set a new password for {resetUser.username}.</p>
          </div>

          <form onSubmit={handleResetPassword} className="user-form">
            <div className="user-field">
              <label htmlFor="reset-password">New password</label>
              <div className="user-password-input">
                <input
                  id="reset-password"
                  type={showResetPassword ? "text" : "password"}
                  placeholder="Minimum 8 characters"
                  value={resetPassword}
                  onChange={(event) => setResetPassword(event.target.value)}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="user-password-toggle"
                  onClick={() => setShowResetPassword(!showResetPassword)}
                  aria-label={
                    showResetPassword ? "Hide password" : "Show password"
                  }
                >
                  {showResetPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="user-form-actions">
              <button
                type="submit"
                className="user-primary-button"
                disabled={resettingId === resetUser.id}
              >
                {resettingId === resetUser.id ? "Resetting..." : "Save Password"}
              </button>
              <button
                type="button"
                className="user-action-button"
                onClick={() => setResetUser(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="users-table-panel">
        <div className="user-section-heading">
          <h2>Existing Users</h2>
          <p>View account details, roles and access status.</p>
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {usersLoading ? (
                <tr>
                  <td colSpan={6} className="users-empty">
                    Loading users...
                  </td>
                </tr>
              ) : usersError ? (
                <tr>
                  <td colSpan={6} className="users-empty">
                    Unable to load users. Please refresh the page.
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="users-empty">
                    No users available.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td className="user-name">{user.username}</td>
                    <td>
                      {`${user.first_name} ${user.last_name}`.trim() || "—"}
                    </td>
                    <td>{user.email || "—"}</td>
                    <td>
                      <span className={`user-role ${user.role.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`user-status ${
                          user.is_active ? "active" : "inactive"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="user-actions">
                        <button
                          type="button"
                          className="user-action-button"
                          onClick={() => openResetPassword(user)}
                          disabled={!user.is_active}
                        >
                          Reset Password
                        </button>

                        {user.is_active && user.id !== currentUser.id && (
                          <button
                            type="button"
                            className="user-action-button danger"
                            onClick={() => handleDeactivate(user)}
                            disabled={deactivatingId === user.id}
                          >
                            {deactivatingId === user.id
                              ? "Deactivating..."
                              : "Deactivate"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}