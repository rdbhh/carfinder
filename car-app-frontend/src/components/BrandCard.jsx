import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

function BrandCard({ brand }) {
  const count = brand.models_count;

  return (
    <Link to={`/brand/${brand.id}`} className="brand-card">
      <div className="brand-logo-container">
        <BrandLogo brand={brand} size={48} />
      </div>
      <h3>{brand.name}</h3>
      {count != null && (
        <span className="brand-count">
          {count} {count === 1 ? "model" : "models"}
        </span>
      )}
    </Link>
  );
}

export default BrandCard;
