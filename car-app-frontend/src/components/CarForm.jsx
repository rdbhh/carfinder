import { useEffect, useMemo, useState } from "react";
import { createModel, updateModel } from "../services/api";
import { BODY_TYPES, FUELS, TRANSMISSIONS, firstErrors } from "../utils/format";
import CarImage from "./CarImage";
import Field from "./Field";
import Modal from "./Modal";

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

function CarForm({ car, brands, onSaved, onClose }) {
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
        ? await updateModel(car.id, formData)
        : await createModel(formData);
      onSaved(saved, editing);
    } catch (err) {
      setErrors(firstErrors(err.errors));
      setBanner(err.errors ? "Please fix the highlighted fields" : err.message);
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

export default CarForm;
