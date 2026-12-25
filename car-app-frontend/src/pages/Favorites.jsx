import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import ModelCard from "../components/ModelCard";
import { CardSkeletons } from "../components/Skeleton";
import { useFavorites } from "../context/favorites";
import { useAsync } from "../hooks/useAsync";
import { getModels } from "../services/api";

function Favorites() {
  const { favorites, clearFavorites, removeFavorites } = useFavorites();

  // Only ids are saved, so prices and pictures are always the current ones
  const { data, error, reload } = useAsync(async () => {
    if (favorites.length === 0) return [];
    const cars = await getModels({ ids: favorites.join(",") });
    removeFavorites(favorites.filter((id) => !cars.some((car) => car.id === id)));
    return cars;
  }, "favorites");
  const cars = favorites.map((id) => data?.find((car) => car.id === id)).filter(Boolean);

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
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : !data ? (
        <CardSkeletons count={favorites.length} />
      ) : (
        <div className="grid">
          {cars.map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Favorites;
