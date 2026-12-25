import { Scale, X } from "lucide-react";
import { Link } from "react-router-dom";
import CarImage from "../components/CarImage";
import ErrorMessage from "../components/ErrorMessage";
import { CardSkeletons } from "../components/Skeleton";
import { MAX_COMPARE, useCompare } from "../context/compare";
import { useAsync } from "../hooks/useAsync";
import { getModels } from "../services/api";
import { carSpecs, formatRange } from "../utils/format";

/** Id of the car whose number wins, or null when fewer than two cars have one or it is a tie. */
function winner(cars, valueOf, pick) {
  const known = cars.filter((car) => valueOf(car) != null);
  if (known.length < 2) return null;
  const best = pick(...known.map(valueOf));
  const winners = known.filter((car) => valueOf(car) === best);
  return winners.length === 1 ? winners[0].id : null;
}

const startingPrice = (car) => car.price_min ?? car.price_max;

function CompareTable({ cars, onRemove }) {
  const cheapest = winner(cars, startingPrice, Math.min);
  const strongest = winner(cars, (car) => car.horsepower, Math.max);
  const specs = cars.map(carSpecs);

  const rows = [
    {
      label: "Price",
      values: cars.map((car) => formatRange(car.price_min, car.price_max)),
      bestId: cheapest,
      note: "Lowest starting price",
    },
    ...specs[0].map(({ label }, i) => ({
      label,
      values: specs.map((list) => list[i].value),
      bestId: label === "Power" ? strongest : null,
      note: "Most power",
    })),
  ];

  return (
    <div className="compare-scroll" role="region" aria-label="Comparison table" tabIndex={0}>
      <table className="compare-table" style={{ "--cars": cars.length }}>
        <thead>
          <tr>
            <td />
            {cars.map((car) => (
              <th key={car.id} scope="col">
                <div className="compare-car">
                  <Link to={`/models/${car.id}`}>
                    <span className="compare-media">
                      <CarImage src={car.image} name={car.name} brand={car.brand?.name} eager />
                    </span>
                    {car.brand && <span className="car-card-brand">{car.brand.name}</span>}
                    <span className="compare-name">{car.name}</span>
                  </Link>
                  <button
                    type="button"
                    className="favorite-btn"
                    onClick={() => onRemove(car.id)}
                    aria-label={`Remove ${car.name} from the comparison`}
                    title="Remove"
                  >
                    <X size={16} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {cars.map((car, i) => (
                <td key={car.id}>
                  {row.values[i] || <span className="compare-missing">Not listed</span>}
                  {row.bestId === car.id && <span className="compare-best">{row.note}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Compare() {
  const { compared, removeCompared, clearCompared } = useCompare();

  // Cars can only be removed on this page, so loading them once is enough
  const { data, error, reload } = useAsync(async () => {
    if (compared.length === 0) return [];
    const cars = await getModels({ ids: compared.join(",") });
    // forget cars that no longer exist
    removeCompared(compared.filter((id) => !cars.some((car) => car.id === id)));
    return cars;
  }, "compare");
  const cars = compared.map((id) => data?.find((car) => car.id === id)).filter(Boolean);

  return (
    <div className="page-container">
      <div className="page-header page-header-row">
        <div>
          <h1>Compare cars</h1>
          <p className="subtitle">
            {compared.length === 1
              ? "Add one or two more cars to see them side by side"
              : `Up to ${MAX_COMPARE} cars side by side`}
          </p>
        </div>
        {compared.length > 0 && (
          <div className="header-actions">
            {compared.length < MAX_COMPARE && <Link to="/cars" className="btn btn-primary">Add a car</Link>}
            <button type="button" className="btn btn-outline" onClick={clearCompared}>Clear all</button>
          </div>
        )}
      </div>

      {compared.length === 0 ? (
        <div className="empty-state">
          <Scale className="empty-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
          <h3>No cars to compare yet</h3>
          <p>Press Compare on two or three cars, then come back here</p>
          <Link to="/cars" className="btn btn-primary">Browse cars</Link>
        </div>
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : cars.length === 0 ? (
        <CardSkeletons count={compared.length} />
      ) : (
        <CompareTable cars={cars} onRemove={(id) => removeCompared([id])} />
      )}
    </div>
  );
}

export default Compare;
