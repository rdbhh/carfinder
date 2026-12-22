import { SearchX } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FilterBar from "../components/FilterBar";
import ModelCard from "../components/ModelCard";
import ErrorMessage from "../components/ErrorMessage";
import { CardSkeletons } from "../components/Skeleton";
import { useAsync } from "../hooks/useAsync";
import { getBrands, getModels } from "../services/api";

const FILTER_KEYS = ["q", "brand_id", "fuel", "body_type", "sort"];

/** Browse every car. Filters live in the URL, so a filtered page can be shared or bookmarked. */
function Cars() {
  const [searchParams, setSearchParams] = useSearchParams();

  const values = Object.fromEntries(FILTER_KEYS.map((k) => [k, searchParams.get(k) || ""]));

  // The search box keeps its own text and updates the URL after a short pause,
  // so we don't call the API on every key press.
  const [qInput, setQInput] = useState(values.q);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (qInput) next.set("q", qInput);
          else next.delete("q");
          return next;
        },
        { replace: true }
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [qInput, setSearchParams]);

  const handleChange = (key, value) => {
    if (key === "q") {
      setQInput(value);
      return;
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );
  };

  const resetFilters = () => {
    setQInput("");
    setSearchParams({}, { replace: true });
  };

  const brandsReq = useAsync(() => getBrands(), "brands");
  const modelsReq = useAsync(() => getModels(values), searchParams.toString());

  const models = modelsReq.data || [];
  const hasFilters = FILTER_KEYS.some((k) => values[k]) || qInput;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Browse cars</h1>
        <p className="subtitle">Search and filter the whole catalogue</p>
      </div>

      <FilterBar
        values={{ ...values, q: qInput }}
        onChange={handleChange}
        brands={brandsReq.data || []}
      />

      {modelsReq.error ? (
        <ErrorMessage message={modelsReq.error} onRetry={modelsReq.reload} />
      ) : !modelsReq.data ? (
        <CardSkeletons count={8} />
      ) : (
        <>
          <p className="result-count">
            {models.length} {models.length === 1 ? "car" : "cars"} found
          </p>

          {models.length === 0 ? (
            <div className="empty-state">
              <SearchX className="empty-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
              <h3>No cars match your search</h3>
              <p>Try a different word or remove a filter</p>
              {hasFilters && (
                <button type="button" onClick={resetFilters} className="btn btn-primary">
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className={`grid ${modelsReq.loading ? "is-refreshing" : ""}`}>
              {models.map((model) => (
                <ModelCard key={model.id} model={model} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Cars;
