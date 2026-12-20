import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandCard from "../components/BrandCard";
import ModelCard from "../components/ModelCard";
import ErrorMessage from "../components/ErrorMessage";
import { BrandSkeletons, CardSkeletons } from "../components/Skeleton";
import { useAsync } from "../hooks/useAsync";
import { getBrands, getModels } from "../services/api";

const BODY_SHORTCUTS = [
  { label: "SUVs", icon: "🚙", params: "body_type=SUV" },
  { label: "Sedans", icon: "🚘", params: "body_type=Sedan" },
  { label: "Coupes", icon: "🏎️", params: "body_type=Coupe" },
  { label: "Trucks", icon: "🛻", params: "body_type=Truck" },
  { label: "Electric", icon: "⚡", params: "fuel=Electric" },
  { label: "Hybrid", icon: "🔋", params: "fuel=Hybrid" },
];

function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const brandsReq = useAsync(() => getBrands(), "brands");
  const latestReq = useAsync(() => getModels({ sort: "newest", limit: 4 }), "latest");

  const brands = brandsReq.data || [];
  const totalCars = brands.reduce((sum, b) => sum + (b.models_count || 0), 0);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/cars?q=${encodeURIComponent(q)}` : "/cars");
  };

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <p className="hero-eyebrow">Your next car starts here</p>
          <h1>Find the car that fits your life</h1>
          <p className="hero-sub">
            Compare brands, specs and price ranges in one place. Save your favorites and decide with confidence.
          </p>

          <form className="hero-search" onSubmit={handleSearch} role="search">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a brand or model, e.g. Tesla or X5"
              aria-label="Search cars"
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          {brandsReq.data && (
            <ul className="hero-stats">
              <li><strong>{totalCars}</strong> cars</li>
              <li><strong>{brands.length}</strong> brands</li>
              <li><strong>Free</strong> to explore</li>
            </ul>
          )}
        </div>
      </section>

      <div className="page-container">
        <section className="section">
          <div className="section-header">
            <h2>Quick picks</h2>
          </div>
          <div className="shortcut-row">
            {BODY_SHORTCUTS.map((s) => (
              <Link key={s.label} to={`/cars?${s.params}`} className="shortcut">
                <span className="shortcut-icon" aria-hidden="true">{s.icon}</span>
                {s.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2>Browse by brand</h2>
            <p>Choose a brand to see its models</p>
          </div>

          {brandsReq.error ? (
            <ErrorMessage
              message={`${brandsReq.error} (expected at http://127.0.0.1:8000)`}
              onRetry={brandsReq.reload}
            />
          ) : brandsReq.loading && !brandsReq.data ? (
            <BrandSkeletons />
          ) : brands.length === 0 ? (
            <div className="empty-state"><p>No brands yet.</p></div>
          ) : (
            <div className="brand-grid">
              {brands.map((brand) => (
                <BrandCard key={brand.id} brand={brand} />
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-header">
            <h2>Latest additions</h2>
            <Link to="/cars" className="section-link">View all cars →</Link>
          </div>

          {latestReq.error ? (
            <ErrorMessage message={latestReq.error} onRetry={latestReq.reload} />
          ) : latestReq.loading && !latestReq.data ? (
            <CardSkeletons count={4} />
          ) : (
            <div className="grid">
              {(latestReq.data || []).map((model) => (
                <ModelCard key={model.id} model={model} />
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export default Home;
