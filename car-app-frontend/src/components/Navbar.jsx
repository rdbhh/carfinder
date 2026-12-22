import { Link, NavLink } from "react-router-dom";
import { Heart } from "lucide-react";
import { useFavorites } from "../context/favorites";

function Navbar() {
  const { count } = useFavorites();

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
          <NavLink to="/admin" className="nav-link nav-link-admin">Admin</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
