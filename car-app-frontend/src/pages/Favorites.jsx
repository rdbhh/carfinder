import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import ModelCard from "../components/ModelCard";
import { useFavorites } from "../context/favorites";

function Favorites() {
  const { favorites, clearFavorites } = useFavorites();

  return (
    <div className="page-container">
      <div className="page-header page-header-row">
        <div>
          <h1>My favorites</h1>
          <p className="subtitle">
            {favorites.length} saved {favorites.length === 1 ? "car" : "cars"}
          </p>
        </div>
        {favorites.length > 0 && (
          <button type="button" className="btn btn-outline" onClick={clearFavorites}>
            Clear all
          </button>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="empty-state">
          <Heart className="empty-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
          <h3>No favorites yet</h3>
          <p>Tap the heart on any car to save it here</p>
          <Link to="/cars" className="btn btn-primary">Browse cars</Link>
        </div>
      ) : (
        <div className="grid">
          {favorites.map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Favorites;
