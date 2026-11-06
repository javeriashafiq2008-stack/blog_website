import { Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";

export default function RoleProtectedRoute({ allowedRoles = [] }) {
  const { token, user } = useSelector((state) => state.authentication.authentication);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    return null;
  }

  const role = !user.role || user.role === "user" ? "reader" : user.role;

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
