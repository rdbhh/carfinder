import { Search } from "lucide-react";
import { FUELS, BODY_TYPES } from "../utils/format";

/**
 * Controlled filter bar. The parent owns the values and decides how to filter
 * (in the browser on the Brand page, through the API on the Browse page).
 *
 * values: { q, brand_id, fuel, body_type, sort }
 */
function FilterBar({ values, onChange, brands }) {
  return (
    <div className="filter-bar">
      <div className="search-wrap">
        <Search className="search-icon" size={16} strokeWidth={1.5} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search by name"
          value={values.q ?? ""}
          onChange={(e) => onChange("q", e.target.value)}
          className="search-input"
          aria-label="Search cars"
        />
      </div>

      {brands && (
        <select
          value={values.brand_id ?? ""}
          onChange={(e) => onChange("brand_id", e.target.value)}
          className="filter-select"
          aria-label="Brand"
        >
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      )}

      <select
        value={values.fuel ?? ""}
        onChange={(e) => onChange("fuel", e.target.value)}
        className="filter-select"
        aria-label="Fuel type"
      >
        <option value="">All fuel types</option>
        {FUELS.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>

      <select
        value={values.body_type ?? ""}
        onChange={(e) => onChange("body_type", e.target.value)}
        className="filter-select"
        aria-label="Body type"
      >
        <option value="">All body types</option>
        {BODY_TYPES.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>

      <select
        value={values.sort ?? ""}
        onChange={(e) => onChange("sort", e.target.value)}
        className="filter-select"
        aria-label="Sort by"
      >
        <option value="">Sort: default</option>
        <option value="price_asc">Price: low to high</option>
        <option value="price_desc">Price: high to low</option>
        <option value="year_desc">Newest year</option>
        <option value="name">Name A–Z</option>
      </select>
    </div>
  );
}

export default FilterBar;
