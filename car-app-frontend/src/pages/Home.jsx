import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import BrandCard from "../components/BrandCard";
import ModelCard from "../components/ModelCard";
import ErrorMessage from "../components/ErrorMessage";
import { BrandSkeletons, CardSkeletons } from "../components/Skeleton";
import { useAsync } from "../hooks/useAsync";
import { getBrands, getModels } from "../services/api";

const BODY_SHORTCUTS = [
  { label: "SUVs", params: "body_type=SUV" },
  { label: "Sedans", params: "body_type=Sedan" },
  { label: "Coupes", params: "body_type=Coupe" },
  { label: "Trucks", params: "body_type=Truck" },
  { label: "Electric", params: "fuel=Electric" },
  { label: "Hybrid", params: "fuel=Hybrid" },
];

function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const brandsReq = useAsync(() => getBrands(), "brands");
  const latestReq = useAsync(() => getModels({ sort: "newest", limit: 4 }), "latest");

  // brands without any cars are only there for sellers to choose from
  const brands = (brandsReq.data || []).filter((b) => b.models_count > 0);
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
          <div className="hero-text">
            <h1>Compare cars by spec and price</h1>
            <p className="hero-sub">
              {brandsReq.data
                ? `${totalCars} models from ${brands.length} brands, each with its price range, specs and a monthly payment estimate.`
                : "Every model with its price range, specs and a monthly payment estimate."}
            </p>

            <form className="hero-search" onSubmit={handleSearch} role="search">
              <Search className="hero-search-icon" size={18} strokeWidth={1.5} aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Brand or model, e.g. Tesla or X5"
                aria-label="Search cars"
              />
              <button type="submit" className="btn btn-primary">Search</button>
            </form>

            <nav className="shortcut-row" aria-label="Quick picks">
              {BODY_SHORTCUTS.map((s) => (
                <Link key={s.label} to={`/cars?${s.params}`} className="shortcut">
                  {s.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link to="/cars?q=e-tron" className="hero-visual">
            <img src="/cars/audi-e-tron-gt.jpg" alt="Audi e-tron GT on a mountain road" />
            <span className="hero-caption">
              <span>Audi e-tron GT</span>
              <span className="hero-caption-meta">Electric, 523 hp</span>
            </span>
          </Link>
        </div>
      </section>

      <div className="page-container">
        <section className="section">
          <div className="section-header">
            <h2>Browse by brand</h2>
            <p>Choose a brand to see its models</p>
          </div>

          {brandsReq.error ? (
            <ErrorMessage
              message={`${brandsReq.error} (expected at http://127.0.0.1:8001)`}
              onRetry={brandsReq.reload}
            />
          ) : brandsReq.loading && !brandsReq.data ? (
            <BrandSkeletons />
          ) : brands.length === 0 ? (
            <div className="empty-state"><p>No brands yet</p></div>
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
            <Link to="/cars" className="section-link">
              View all cars <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </Link>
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
