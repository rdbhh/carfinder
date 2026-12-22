import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import CarImage from "./CarImage";
import { useFavorites } from "../context/favorites";
import { formatPrice } from "../utils/format";

function ModelCard({ model }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(model.id);
  const brandName = model.brand?.name;
  const from = formatPrice(model.price_min);
  const to = formatPrice(model.price_max);
  const specs = [model.year, model.fuel, model.body_type].filter(Boolean);

  return (
    <article className="car-card">
      <Link to={`/models/${model.id}`} className="car-card-link">
        <div className="car-card-media">
          <CarImage src={model.image} name={model.name} brand={brandName} />
        </div>

        <div className="car-card-body">
          <div className="car-card-title">
            {brandName && <p className="car-card-brand">{brandName}</p>}
            <h3>{model.name}</h3>
          </div>

          {specs.length > 0 && (
            <ul className="spec-line">
              {specs.map((s) => <li key={s}>{s}</li>)}
            </ul>
          )}

          <div className="car-card-price">
            <span className="price-label">From</span>
            <span className="price-figure">{from || "On request"}</span>
            {to && to !== from && <span className="price-to">to {to}</span>}
          </div>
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
        <Heart size={16} strokeWidth={1.5} fill={favorite ? "currentColor" : "none"} aria-hidden="true" />
      </button>
    </article>
  );
}

export default ModelCard;
