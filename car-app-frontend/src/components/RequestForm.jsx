import { useAuth } from "../context/auth";
import { useForm } from "../hooks/useForm";
import { sendCarRequest } from "../services/api";
import Field from "./Field";
import Modal from "./Modal";

const CHOICES = { test_drive: "Request a test drive", contact: "Ask a question" };

/** Ask a question about a car, or request a test drive. `onSent` runs once the server has saved it. */
function RequestForm({ car, onSent, onClose }) {
  const { user } = useAuth();
  const form = useForm(
    { type: "test_drive", name: user?.name ?? "", email: user?.email ?? "", phone: "", preferred_date: "", message: "" },
    async (values) => {
      await sendCarRequest(car.id, values);
      onSent();
    }
  );
  const type = form.field("type");
  const isTestDrive = type.value === "test_drive";

  return (
    <Modal title={`${car.brand?.name ?? ""} ${car.name}`.trim()} onClose={onClose}>
      <form onSubmit={form.submit} className="form-grid" noValidate>
        {form.banner && <div className="form-banner form-banner-error form-span" role="alert">{form.banner}</div>}

        <fieldset className="role-choice form-span">
          <legend className="form-label">What would you like?</legend>
          {Object.entries(CHOICES).map(([value, label]) => (
            <label key={value}>
              <input type="radio" name="type" value={value} checked={type.value === value} onChange={type.onChange} />
              {label}
            </label>
          ))}
          {form.errors.type && <span className="form-error">{form.errors.type}</span>}
        </fieldset>

        <Field label="Your name" error={form.errors.name}>
          <input autoComplete="name" {...form.field("name")} />
        </Field>
        <Field label="Email" error={form.errors.email}>
          <input type="email" autoComplete="email" {...form.field("email")} />
        </Field>
        <Field label="Phone (optional)" error={form.errors.phone}>
          <input type="tel" autoComplete="tel" {...form.field("phone")} />
        </Field>
        {isTestDrive && (
          <Field label="Preferred day (optional)" error={form.errors.preferred_date}>
            <input type="date" {...form.field("preferred_date")} />
          </Field>
        )}
        <div className="form-span">
          <Field label={isTestDrive ? "Message (optional)" : "Your question"} error={form.errors.message}>
            <textarea rows="3" {...form.field("message")} />
          </Field>
        </div>

        <p className="field-note form-span">
          {car.seller ? `${car.seller.name} and the CarFinder admin` : "The CarFinder admin"} will see your contact details.
        </p>

        <div className="modal-actions form-span">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={form.busy}>
            {form.busy ? "Sending…" : "Send request"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default RequestForm;
