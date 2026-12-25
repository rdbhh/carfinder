import { Link, NavLink } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../context/auth";
import { useCompare } from "../context/compare";
import { useFavorites } from "../context/favorites";

function Navbar() {
  const { count } = useFavorites();
  const { count: compareCount } = useCompare();
  const { user, loading, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo" aria-label="CarFinder home">
          <span className="nav-logo-mark" aria-hidden="true" />
          CarFinder
        </Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/cars" className="nav-link">Browse cars</NavLink>
          <NavLink to="/favorites" className="nav-link">
            <Heart size={16} strokeWidth={1.5} aria-hidden="true" />
            Favorites
            {count > 0 && <span className="nav-badge">{count}</span>}
          </NavLink>
          <NavLink to="/compare" className="nav-link nav-link-compare">
            Compare
            {compareCount > 0 && <span className="nav-badge">{compareCount}</span>}
          </NavLink>
          {user?.role === "seller" && <NavLink to="/my-cars" className="nav-link">My cars</NavLink>}
          {user?.role === "admin" && <NavLink to="/admin" className="nav-link">Admin</NavLink>}
          {user && (
            <button type="button" className="nav-link nav-link-account" onClick={logout} title={`Logged in as ${user.name}`}>
              Log out
            </button>
          )}
          {!user && !loading && <NavLink to="/login" className="nav-link nav-link-account">Log in</NavLink>}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
