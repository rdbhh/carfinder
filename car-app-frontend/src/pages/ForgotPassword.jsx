import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import Field from "../components/Field";
import { useForm } from "../hooks/useForm";
import { forgotPassword } from "../services/api";

function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const form = useForm({ email: "" }, async (values) => {
    setSent(false);
    await forgotPassword(values);
    setSent(true);
  });

  return (
    <AuthCard
      title="Forgot your password?"
      form={form}
      submitLabel="Send the link"
      busyLabel="Sending…"
      footer={<p><Link to="/login" className="text-link">Back to log in</Link></p>}
    >
      <p>Enter your email and we'll send you a link to choose a new one.</p>
      <Field label="Email" error={form.errors.email}>
        <input type="email" autoComplete="email" autoFocus {...form.field("email")} />
      </Field>
      {sent && (
        <div className="form-banner form-banner-success" role="status">
          If that email has an account, a reset link is on its way.
        </div>
      )}
    </AuthCard>
  );
}

export default ForgotPassword;
