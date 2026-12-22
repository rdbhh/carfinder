import { KeyRound, Plus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import CarImage from "../components/CarImage";
import { useAsync } from "../hooks/useAsync";
import {
  checkAdminKey,
  createBrand,
  createModel,
  deleteModel,
  getBrands,
  getModels,
  updateModel,
} from "../services/api";
import { BODY_TYPES, FUELS, TRANSMISSIONS, formatRange } from "../utils/format";

const KEY_STORAGE = "carfinder-admin-key";

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

function Field({ label, error, children }) {
  return (
    <label className="form-field">
      <span className="form-label">{label}</span>
      {children}
      {error && <span className="form-error">{error}</span>}
    </label>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} strokeWidth={1.5} aria-hidden="true" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Laravel validation errors look like { field: ["message", ...] }; keep the first message of each field. */
const firstErrors = (errors) =>
  Object.fromEntries(Object.entries(errors || {}).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));

/* ------------------------------------------------------------------ */
/* Login                                                               */
/* ------------------------------------------------------------------ */

function AdminLogin({ onLogin }) {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await checkAdminKey(key.trim());
      onLogin(key.trim());
    } catch (err) {
      setError(err.status === 401 ? "That admin key is not correct" : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-container">
      <form className="auth-card" onSubmit={submit}>
        <KeyRound className="auth-icon" size={24} strokeWidth={1.5} aria-hidden="true" />
        <h1>Admin area</h1>
        <p>
          Enter the admin key to manage cars. It is the <code>ADMIN_KEY</code> value in the backend{" "}
          <code>.env</code> file.
        </p>

        <Field label="Admin key">
          <input
            type="password"
            className="input"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            autoFocus
            autoComplete="off"
          />
        </Field>

        {error && <div className="form-banner form-banner-error" role="alert">{error}</div>}

        <button type="submit" className="btn btn-primary btn-block" disabled={busy || !key.trim()}>
          {busy ? "Checking…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Car form (create + edit)                                            */
/* ------------------------------------------------------------------ */

const EMPTY_CAR = {
  brand_id: "",
  name: "",
  year: "",
  fuel: "",
  body_type: "",
  transmission: "",
  horsepower: "",
  seats: "",
  price_min: "",
  price_max: "",
  description: "",
};

function CarForm({ car, brands, adminKey, onSaved, onClose, onUnauthorized }) {
  const editing = Boolean(car);
  const [values, setValues] = useState(() =>
    car ? Object.fromEntries(Object.keys(EMPTY_CAR).map((k) => [k, car[k] ?? ""])) : EMPTY_CAR
  );
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);

  // preview of the newly chosen picture (released when it changes or the form closes)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const set = (key) => (e) => setValues((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setBanner("");

    const formData = new FormData();
    Object.entries(values).forEach(([k, v]) => formData.append(k, v ?? ""));
    if (file) formData.append("image_file", file);

    try {
      const saved = editing
        ? await updateModel(car.id, formData, adminKey)
        : await createModel(formData, adminKey);
      onSaved(saved, editing);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
      } else {
        setErrors(firstErrors(err.errors));
        setBanner(err.errors ? "Please fix the highlighted fields" : err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? `Edit ${car.name}` : "Add a car"} onClose={onClose}>
      <form onSubmit={submit} className="form-grid" noValidate>
        {banner && (
          <div className="form-banner form-banner-error form-span" role="alert">{banner}</div>
        )}

        <Field label="Brand *" error={errors.brand_id}>
          <select className="input" value={values.brand_id} onChange={set("brand_id")}>
            <option value="">Choose a brand…</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </Field>

        <Field label="Model name *" error={errors.name}>
          <input className="input" value={values.name} onChange={set("name")} placeholder="e.g. X5" />
        </Field>

        <Field label="Year" error={errors.year}>
          <input className="input" type="number" value={values.year} onChange={set("year")} placeholder="2023" />
        </Field>

        <Field label="Fuel" error={errors.fuel}>
          <select className="input" value={values.fuel} onChange={set("fuel")}>
            <option value="">—</option>
            {FUELS.map((f) => <option key={f}>{f}</option>)}
          </select>
        </Field>

        <Field label="Body type" error={errors.body_type}>
          <select className="input" value={values.body_type} onChange={set("body_type")}>
            <option value="">—</option>
            {BODY_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>

        <Field label="Transmission" error={errors.transmission}>
          <select className="input" value={values.transmission} onChange={set("transmission")}>
            <option value="">—</option>
            {TRANSMISSIONS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>

        <Field label="Horsepower" error={errors.horsepower}>
          <input className="input" type="number" value={values.horsepower} onChange={set("horsepower")} />
        </Field>

        <Field label="Seats" error={errors.seats}>
          <input className="input" type="number" value={values.seats} onChange={set("seats")} />
        </Field>

        <Field label="Minimum price ($)" error={errors.price_min}>
          <input className="input" type="number" value={values.price_min} onChange={set("price_min")} />
        </Field>

        <Field label="Maximum price ($)" error={errors.price_max}>
          <input className="input" type="number" value={values.price_max} onChange={set("price_max")} />
        </Field>

        <div className="form-span">
          <Field label="Description" error={errors.description}>
            <textarea className="input" rows="3" value={values.description} onChange={set("description")} />
          </Field>
        </div>

        <div className="form-span">
          <Field label="Picture (JPG, PNG or WebP, max 4 MB)" error={errors.image_file}>
            <input
              className="input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </Field>

          {(preview || (editing && car.image)) && (
            <div className="upload-preview">
              {preview ? (
                <img src={preview} alt="New picture preview" />
              ) : (
                <CarImage src={car.image} name={car.name} brand={car.brand?.name} />
              )}
              <span>{preview ? "New picture (saved when you click Save)" : "Current picture"}</span>
            </div>
          )}
        </div>

        <div className="modal-actions form-span">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : editing ? "Save changes" : "Add car"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Brand form                                                          */
/* ------------------------------------------------------------------ */

function BrandForm({ adminKey, onSaved, onClose, onUnauthorized }) {
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setBanner("");

    const formData = new FormData();
    formData.append("name", name);
    if (file) formData.append("logo_file", file);

    try {
      const saved = await createBrand(formData, adminKey);
      onSaved(saved);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
      } else {
        setErrors(firstErrors(err.errors));
        setBanner(err.errors ? "Please fix the highlighted fields" : err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Add a brand" onClose={onClose}>
      <form onSubmit={submit} className="form-grid" noValidate>
        {banner && (
          <div className="form-banner form-banner-error form-span" role="alert">{banner}</div>
        )}

        <div className="form-span">
          <Field label="Brand name *" error={errors.name}>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Volkswagen"
              autoFocus
            />
          </Field>
        </div>

        <div className="form-span">
          <Field label="Logo (optional)" error={errors.logo_file}>
            <input
              className="input"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </Field>
        </div>

        <div className="modal-actions form-span">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Add brand"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

function Dashboard({ adminKey, onLogout }) {
  const carsReq = useAsync(() => getModels({ sort: "newest" }), "cars");
  const brandsReq = useAsync(() => getBrands(), "brands");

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
  const brands = brandsReq.data || [];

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

  const handleUnauthorized = () => {
    onLogout();
  };

  const handleSaved = (car, wasEditing) => {
    setEditing(null);
    setToast({ type: "success", message: `${car.name} was ${wasEditing ? "updated" : "added"}` });
    refresh();
  };

  const handleDelete = async (car) => {
    try {
      await deleteModel(car.id, adminKey);
      setToast({ type: "success", message: `${car.name} was deleted` });
      setConfirmId(null);
      refresh();
    } catch (err) {
      if (err.status === 401) return handleUnauthorized();
      setToast({ type: "error", message: err.message });
    }
  };

  return (
    <div className="page-container">
      <div className="page-header page-header-row">
        <div>
          <h1>Admin</h1>
          <p className="subtitle">Add, edit and remove cars</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-outline" onClick={() => setAddingBrand(true)}>
            <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add brand
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
            <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> Add car
          </button>
          <button type="button" className="btn btn-ghost" onClick={onLogout}>Sign out</button>
        </div>
      </div>

      {toast && <div className={`toast toast-${toast.type}`} role="status">{toast.message}</div>}

      <div className="stat-row">
        <div className="stat-card"><span>{cars.length}</span>cars</div>
        <div className="stat-card"><span>{brands.length}</span>brands</div>
      </div>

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
              <tr><td colSpan="6" className="table-message">No cars found</td></tr>
            )}
            {visible.map((car) => (
              <tr key={car.id}>
                <td className="thumb-cell">
                  <CarImage src={car.image} name={car.name} brand={car.brand?.name} className="thumb" />
                </td>
                <td>
                  <strong>{car.name}</strong>
                  <div className="table-sub">{car.brand?.name}</div>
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

      {editing && (
        <CarForm
          car={editing === "new" ? null : editing}
          brands={brands}
          adminKey={adminKey}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {addingBrand && (
        <BrandForm
          adminKey={adminKey}
          onSaved={(brand) => {
            setAddingBrand(false);
            setToast({ type: "success", message: `${brand.name} was added. You can now add cars to it` });
            refresh();
          }}
          onClose={() => setAddingBrand(false)}
          onUnauthorized={handleUnauthorized}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

function Admin() {
  // sessionStorage: the key is forgotten when the browser tab is closed
  const [adminKey, setAdminKey] = useState(() => {
    try {
      return sessionStorage.getItem(KEY_STORAGE) || "";
    } catch {
      return "";
    }
  });

  const login = (key) => {
    try {
      sessionStorage.setItem(KEY_STORAGE, key);
    } catch {
      /* ignore: the key just won't survive a page reload */
    }
    setAdminKey(key);
  };

  const logout = () => {
    try {
      sessionStorage.removeItem(KEY_STORAGE);
    } catch {
      /* ignore */
    }
    setAdminKey("");
  };

  if (!adminKey) return <AdminLogin onLogin={login} />;
  return <Dashboard adminKey={adminKey} onLogout={logout} />;
}

export default Admin;
