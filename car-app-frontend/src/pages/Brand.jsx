import { SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BrandLogo from "../components/BrandLogo";
import FilterBar from "../components/FilterBar";
import ModelCard from "../components/ModelCard";
import ErrorMessage from "../components/ErrorMessage";
import { CardSkeletons } from "../components/Skeleton";
import { useAsync } from "../hooks/useAsync";
import { getBrandById, getModelsByBrand } from "../services/api";

const SORTS = {
  price_asc: (a, b) => (a.price_min ?? Infinity) - (b.price_min ?? Infinity),
  price_desc: (a, b) => (b.price_min ?? -Infinity) - (a.price_min ?? -Infinity),
  year_desc: (a, b) => (b.year ?? 0) - (a.year ?? 0),
  name: (a, b) => a.name.localeCompare(b.name),
};

function Brand() {
  const { id } = useParams();
  const [filters, setFilters] = useState({ q: "", fuel: "", body_type: "", sort: "" });

  const { data, loading, error, reload } = useAsync(async () => {
    const [brand, models] = await Promise.all([getBrandById(id), getModelsByBrand(id)]);
    // the models endpoint doesn't include the brand, so attach it (cards and favorites show it)
    return { brand, models: models.map((m) => ({ ...m, brand })) };
  }, id);

  const handleChange = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));
  const resetFilters = () => setFilters({ q: "", fuel: "", body_type: "", sort: "" });

  // Filtering and sorting are derived from the data, so no extra state or effect is needed
  const visible = useMemo(() => {
    let list = data?.models || [];
    const term = filters.q.trim().toLowerCase();
    if (term) list = list.filter((m) => m.name.toLowerCase().includes(term));
    if (filters.fuel) list = list.filter((m) => m.fuel === filters.fuel);
    if (filters.body_type) list = list.filter((m) => m.body_type === filters.body_type);
    if (SORTS[filters.sort]) list = [...list].sort(SORTS[filters.sort]);
    return list;
  }, [data, filters]);

  if (error) {
    return (
      <div className="page-container">
        <ErrorMessage message={error} onRetry={reload} />
        <Link to="/" className="btn btn-outline">← Back to brands</Link>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="page-container">
        <CardSkeletons count={4} />
      </div>
    );
  }

  const { brand, models } = data;
  const hasFilters = filters.q || filters.fuel || filters.body_type || filters.sort;

  return (
    <div className="page-container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span>{brand.name}</span>
      </nav>

      <div className="brand-header">
        <div className="brand-header-logo">
          <BrandLogo brand={brand} size={64} />
        </div>
        <div>
          <h1>{brand.name}</h1>
          <p className="subtitle">
            {models.length} {models.length === 1 ? "model" : "models"} available
          </p>
        </div>
      </div>

      <FilterBar values={filters} onChange={handleChange} />

      {visible.length === 0 ? (
        <div className="empty-state">
          <SearchX className="empty-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
          <h3>No models match your filters</h3>
          {hasFilters && (
            <button type="button" onClick={resetFilters} className="btn btn-primary">
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid">
          {visible.map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Brand;
