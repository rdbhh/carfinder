import { Link } from "react-router-dom";
import CarImage from "./CarImage";
import { useFavorites } from "../context/favorites";
import { fuelIcon, formatPrice, formatRange } from "../utils/format";

function ModelCard({ model }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(model.id);
  const brandName = model.brand?.name;
  const from = formatPrice(model.price_min);

  return (
    <article className="car-card">
      <Link to={`/models/${model.id}`} className="car-card-link">
        <div className="car-card-media">
          <CarImage src={model.image} name={model.name} brand={brandName} />
          {from && <span className="price-tag">From {from}</span>}
        </div>

        <div className="car-card-body">
          {brandName && <p className="car-card-brand">{brandName}</p>}
          <h3>{model.name}</h3>

          <div className="chips">
            {model.year && <span className="chip">{model.year}</span>}
            {model.fuel && (
              <span className={`chip chip-fuel chip-${model.fuel.toLowerCase()}`}>
                {fuelIcon[model.fuel]} {model.fuel}
              </span>
            )}
            {model.body_type && <span className="chip">{model.body_type}</span>}
          </div>

          <p className="car-card-range">{formatRange(model.price_min, model.price_max)}</p>
        </div>
      </Link>

      <button
        type="button"
        className={`favorite-btn ${favorite ? "active" : ""}`}
        onClick={() => toggleFavorite(model)}
        aria-pressed={favorite}
        aria-label={favorite ? `Remove ${model.name} from favorites` : `Add ${model.name} to favorites`}
        title={favorite ? "Remove from favorites" : "Add to favorites"}
      >
        ♥
      </button>
    </article>
  );
}

export default ModelCard;
