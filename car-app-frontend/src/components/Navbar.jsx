import { Link, NavLink } from "react-router-dom";
import { useFavorites } from "../context/favorites";

function Navbar() {
  const { count } = useFavorites();

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="nav-logo-icon" aria-hidden="true">🚗</span>
          Car<span>Finder</span>
        </Link>

        <nav className="nav-links" aria-label="Main">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/cars" className="nav-link">Browse cars</NavLink>
          <NavLink to="/favorites" className="nav-link">
            <span aria-hidden="true">♥</span> Favorites
            {count > 0 && <span className="nav-badge">{count}</span>}
          </NavLink>
          <NavLink to="/admin" className="nav-link nav-link-admin">Admin</NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
