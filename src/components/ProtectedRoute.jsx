
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../contexts/AuthContext";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="status-message">Checking authentication...</p>;
  }

  if (!user) {
    return (
      <Navigate
        to="/sign-in-required"
        state={{ from: location }}
        replace
      />
    );
  }

  return <Outlet />;
}
