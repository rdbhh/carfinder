import { useState } from "react";
import { createBrand } from "../services/api";
import { firstErrors } from "../utils/format";
import Field from "./Field";
import Modal from "./Modal";

function BrandForm({ onSaved, onClose }) {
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
      const saved = await createBrand(formData);
      onSaved(saved);
    } catch (err) {
      setErrors(firstErrors(err.errors));
      setBanner(err.errors ? "Please fix the highlighted fields" : err.message);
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
          <Field label="Logo (JPG, PNG or WebP, max 2 MB, optional)" error={errors.logo_file}>
            <input
              className="input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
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

export default BrandForm;
