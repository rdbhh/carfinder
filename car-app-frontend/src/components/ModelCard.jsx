import { Link } from "react-router-dom";
import { Check, Heart, Plus } from "lucide-react";
import CarImage from "./CarImage";
import { MAX_COMPARE, useCompare } from "../context/compare";
import { useFavorites } from "../context/favorites";
import { formatPrice } from "../utils/format";

function ModelCard({ model }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isCompared, toggleCompare, isFull } = useCompare();
  const compared = isCompared(model.id);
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
        className={`compare-btn ${compared ? "active" : ""}`}
        onClick={() => toggleCompare(model.id)}
        disabled={isFull && !compared}
        aria-pressed={compared}
        aria-label={`Compare ${model.name}`}
        title={isFull && !compared ? `You can compare up to ${MAX_COMPARE} cars` : undefined}
      >
        {compared ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}
        Compare
      </button>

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
