import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import CarImage from "../components/CarImage";
import ErrorMessage from "../components/ErrorMessage";
import ModelCard from "../components/ModelCard";
import RequestForm from "../components/RequestForm";
import { useAuth } from "../context/auth";
import { MAX_COMPARE, useCompare } from "../context/compare";
import { useFavorites } from "../context/favorites";
import { useAsync } from "../hooks/useAsync";
import { getModelById, getModelsByBrand } from "../services/api";
import { Check, Heart, Plus } from "lucide-react";
import { carSpecs, formatPrice, formatRange, monthlyPayment } from "../utils/format";

/** Small interactive loan estimator (down payment, term and interest rate). */
function FinanceCalculator({ price }) {
  const [down, setDown] = useState(10);
  const [months, setMonths] = useState(60);
  const [apr, setApr] = useState(5.5);

  const payment = monthlyPayment(price, down, months, apr);
  const total = payment * months + price * (down / 100);

  return (
    <section className="detail-section calculator">
      <h2>Estimate your monthly payment</h2>
      <p>Based on a price of {formatPrice(Math.round(price))}, the middle of the range. This is only an estimate.</p>

      <div className="calc-grid">
        <label>
          <span>Down payment: <strong>{down}%</strong> ({formatPrice(Math.round((price * down) / 100))})</span>
          <input type="range" min="0" max="50" step="5" value={down} onChange={(e) => setDown(Number(e.target.value))} />
        </label>
        <label>
          <span>Loan term: <strong>{months} months</strong></span>
          <input type="range" min="12" max="84" step="12" value={months} onChange={(e) => setMonths(Number(e.target.value))} />
        </label>
        <label>
          <span>Interest rate: <strong>{apr.toFixed(1)}%</strong></span>
          <input type="range" min="0" max="15" step="0.5" value={apr} onChange={(e) => setApr(Number(e.target.value))} />
        </label>
      </div>

      <div className="calc-result">
        <div>
          <span className="calc-label">Monthly payment</span>
          <span className="calc-amount">{formatPrice(Math.round(payment))}</span>
        </div>
        <div>
          <span className="calc-label">Total cost</span>
          <span className="calc-total">{formatPrice(Math.round(total))}</span>
        </div>
      </div>
    </section>
  );
}

function Model() {
  const { id } = useParams();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isCompared, toggleCompare, isFull } = useCompare();
  const { user } = useAuth();
  const [formFor, setFormFor] = useState(null); // id of the car the request form is open for
  const [sentFor, setSentFor] = useState(null); // id of the car a request was just sent for

  const { data: model, loading, error, reload } = useAsync(() => getModelById(id), id);

  // other cars of the same brand
  const brandId = model?.brand_id;
  const relatedReq = useAsync(
    () => (brandId ? getModelsByBrand(brandId) : Promise.resolve([])),
    `related-${brandId ?? "none"}`
  );

  if (error) {
    return (
      <div className="page-container">
        <ErrorMessage message={error} onRetry={reload} />
        <Link to="/cars" className="btn btn-outline">← Browse cars</Link>
      </div>
    );
  }

  if (loading || !model || String(model.id) !== String(id)) {
    return (
      <div className="page-container">
        <div className="detail-grid">
          <div className="skeleton detail-skeleton-media" />
          <div>
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
          </div>
        </div>
      </div>
    );
  }

  const brand = model.brand;
  const favorite = isFavorite(model.id);
  const compared = isCompared(model.id);
  const related = (relatedReq.data || [])
    .filter((m) => m.id !== model.id)
    .slice(0, 3)
    .map((m) => ({ ...m, brand }));

  const basePrice =
    model.price_min != null && model.price_max != null
      ? (model.price_min + model.price_max) / 2
      : model.price_min ?? model.price_max;

  const specs = carSpecs(model).filter((s) => s.value);

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        {brand && (
          <>
            <Link to={`/brand/${brand.id}`}>{brand.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        )}
        <span>{model.name}</span>
      </nav>

      <div className="detail-grid">
        <div className="detail-media">
          <CarImage src={model.image} name={model.name} brand={brand?.name} className="detail-image" eager />
        </div>

        <div className="detail-main">
          {brand && (
            <Link to={`/brand/${brand.id}`} className="detail-brand">
              <BrandLogo brand={brand} size={28} />
              {brand.name}
            </Link>
          )}
          <h1>{model.name}</h1>
          {model.year && <p className="detail-year">{model.year} model</p>}
          {model.seller && <p className="detail-seller">Listed by {model.seller.name}</p>}

          <div className="price-panel">
            <span className="price-panel-label">Price range</span>
            <span className="price-panel-value">{formatRange(model.price_min, model.price_max)}</span>
            {model.price_min != null && model.price_max != null && model.price_min !== model.price_max && (
              <span className="price-panel-note">Depends on trim and options</span>
            )}
          </div>

          {sentFor === model.id && (
            <p className="form-banner form-banner-success" role="status">
              Your request was sent. You'll get an answer by email or phone.
            </p>
          )}

          <div className="detail-actions">
            {/* sellers don't need to contact themselves */}
            {!(user && user.id === model.seller?.id) && (
              <button type="button" className="btn btn-primary" onClick={() => setFormFor(model.id)}>
                Contact or test drive
              </button>
            )}
            <button
              type="button"
              className={`btn ${favorite ? "btn-danger-soft" : "btn-outline"}`}
              onClick={() => toggleFavorite({ ...model, brand })}
              aria-pressed={favorite}
            >
              <Heart size={16} strokeWidth={1.5} fill={favorite ? "currentColor" : "none"} aria-hidden="true" />
              {favorite ? "Saved to favorites" : "Add to favorites"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => toggleCompare(model.id)}
              disabled={isFull && !compared}
              aria-pressed={compared}
              title={isFull && !compared ? `You can compare up to ${MAX_COMPARE} cars` : undefined}
            >
              {compared ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
              Compare
            </button>
            {brand && (
              <Link to={`/brand/${brand.id}`} className="btn btn-outline">
                More from {brand.name}
              </Link>
            )}
          </div>
        </div>
      </div>

      {formFor === model.id && (
        <RequestForm
          car={model}
          onSent={() => {
            setFormFor(null);
            setSentFor(model.id);
          }}
          onClose={() => setFormFor(null)}
        />
      )}

      {specs.length > 0 && (
        <section className="detail-section">
          <h2>Specifications</h2>
          <dl className="spec-grid">
            {specs.map((s) => (
              <div className="spec" key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {model.description && (
        <section className="detail-section">
          <h2>About this car</h2>
          <p className="detail-description">{model.description}</p>
        </section>
      )}

      {basePrice > 0 && <FinanceCalculator key={model.id} price={basePrice} />}

      {related.length > 0 && (
        <section className="detail-section">
          <h2>More from {brand?.name}</h2>
          <div className="grid">
            {related.map((m) => (
              <ModelCard key={m.id} model={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default Model;
