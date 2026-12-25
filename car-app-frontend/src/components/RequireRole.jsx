import { Navigate, useLocation } from "react-router-dom";
import { homeFor, useAuth } from "../context/auth";

/** Shows the page only to the given roles. The API checks the role again on every request. */
function RequireRole({ roles, children }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <div className="page-container"><p className="subtitle">Loading…</p></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: pathname }} />;
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user)} replace />;
  return children;
}

export default RequireRole;
