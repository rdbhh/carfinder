import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useAsync } from "../hooks/useAsync";
import { deleteModel, getBrands, getCarRequests } from "../services/api";
import { formatRange } from "../utils/format";
import BrandForm from "./BrandForm";
import CarForm from "./CarForm";
import CarImage from "./CarImage";
import RequestList from "./RequestList";

/** Table of cars with add, edit and delete, and the requests about them. Used by the admin (every car) and by sellers (their own). */
function CarManager({ title, subtitle, loadCars, canAddBrands = false, emptyMessage = "No cars found" }) {
  const carsReq = useAsync(loadCars, "cars");
  const brandsReq = useAsync(() => getBrands(), "brands");
  const requestsReq = useAsync(getCarRequests, "requests");

  const [tab, setTab] = useState("cars"); // "cars" | "requests"

  const [editing, setEditing] = useState(null); // null | "new" | a car
  const [addingBrand, setAddingBrand] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const [filter, setFilter] = useState("");
  const [toast, setToast] = useState(null);

  // toasts disappear on their own
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const cars = useMemo(() => carsReq.data || [], [carsReq.data]);
  const brands = useMemo(
    () => [...(brandsReq.data || [])].sort((a, b) => a.name.localeCompare(b.name)),
    [brandsReq.data]
  );
  // the other brands are only there to choose from when adding a car
  const brandsWithCars = brands.filter((b) => b.models_count > 0).length;

  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return cars;
    return cars.filter((c) => `${c.brand?.name} ${c.name}`.toLowerCase().includes(term));
  }, [cars, filter]);

  const { reload: reloadCars } = carsReq;
  const { reload: reloadBrands } = brandsReq;
  const refresh = () => {
    reloadCars();
    reloadBrands();
  };

  const handleSaved = (car, wasEditing) => {
    setEditing(null);
    setToast({ type: "success", message: `${car.name} was ${wasEditing ? "updated" : "added"}` });
    refresh();
  };

  const handleDelete = async (car) => {
    try {
      await deleteModel(car.id);
      setToast({ type: "success", message: `${car.name} was deleted` });
      setConfirmId(null);
      refresh();
    } catch (err) {
      setToast({ type: "error", message: err.message });
    }
  };

  return (
    <div className="page-container">
      <div className="page-header page-header-row">
        <div>
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
        <div className="header-actions">
          {canAddBrands && (
            <button type="button" className="btn btn-outline" onClick={() => setAddingBrand(true)}>
              <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add brand
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
            <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add car
          </button>
        </div>
      </div>

      {toast && <div className={`toast toast-${toast.type}`} role="status">{toast.message}</div>}

      <div className="stat-row">
        <div className="stat-card"><span>{cars.length}</span>cars</div>
        {canAddBrands && <div className="stat-card"><span>{brandsWithCars}</span>brands with cars</div>}
      </div>

      <div className="view-switch" role="group" aria-label="Show">
        <button type="button" aria-pressed={tab === "cars"} onClick={() => setTab("cars")}>Cars</button>
        <button type="button" aria-pressed={tab === "requests"} onClick={() => setTab("requests")}>
          Requests{requestsReq.data && ` (${requestsReq.data.length})`}
        </button>
      </div>

      {tab === "requests" ? <RequestList requests={requestsReq} /> : <>
      {carsReq.error && (
        <div className="error" role="alert">
          <p>{carsReq.error}</p>
          <button type="button" className="btn btn-outline" onClick={refresh}>Try again</button>
        </div>
      )}

      <div className="table-toolbar">
        <input
          type="search"
          className="input"
          placeholder="Filter the table"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filter cars"
        />
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Picture</th>
              <th>Car</th>
              <th>Year</th>
              <th>Fuel</th>
              <th>Price range</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {carsReq.loading && !carsReq.data && (
              <tr><td colSpan="6" className="table-message">Loading…</td></tr>
            )}
            {carsReq.data && visible.length === 0 && (
              <tr><td colSpan="6" className="table-message">{cars.length === 0 ? emptyMessage : "No cars found"}</td></tr>
            )}
            {visible.map((car) => (
              <tr key={car.id}>
                <td className="thumb-cell">
                  <CarImage src={car.image} name={car.name} brand={car.brand?.name} className="thumb" />
                </td>
                <td>
                  <strong>{car.name}</strong>
                  <div className="table-sub">
                    {car.brand?.name}
                    {car.seller && `, listed by ${car.seller.name}`}
                  </div>
                </td>
                <td>{car.year || "—"}</td>
                <td>{car.fuel || "—"}</td>
                <td>{formatRange(car.price_min, car.price_max)}</td>
                <td className="actions-cell">
                  {confirmId === car.id ? (
                    <>
                      <span className="confirm-text">Delete?</span>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(car)}>
                        Yes, delete
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(car)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm btn-danger-text"
                        onClick={() => setConfirmId(car.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>}

      {editing && (
        <CarForm
          car={editing === "new" ? null : editing}
          brands={brands}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
        />
      )}

      {addingBrand && (
        <BrandForm
          onSaved={(brand) => {
            setAddingBrand(false);
            setToast({ type: "success", message: `${brand.name} was added. You can now add cars to it` });
            refresh();
          }}
          onClose={() => setAddingBrand(false)}
        />
      )}
    </div>
  );
}

export default CarManager;
