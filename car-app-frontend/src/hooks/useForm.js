import { useState } from "react";
import { firstErrors } from "../utils/format";

/** Values, field errors and busy state for a simple form. `onSubmit` receives the values. */
export function useForm(initial, onSubmit) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setBanner("");
    try {
      await onSubmit(values);
    } catch (err) {
      setErrors(firstErrors(err.errors));
      setBanner(err.errors ? "" : err.status === 429 ? "Too many tries. Wait a minute, then try again" : err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (name) => ({
    name,
    className: "input",
    value: values[name],
    onChange: (e) => setValues((prev) => ({ ...prev, [name]: e.target.value })),
  });

  return { errors, banner, busy, submit, field, values };
}
