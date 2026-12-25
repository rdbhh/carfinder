import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import Field from "../components/Field";
import { useForm } from "../hooks/useForm";
import { resetPassword } from "../services/api";

/** Opened from the link in the password reset email: /reset-password?token=...&email=... */
function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const form = useForm({ password: "", password_confirmation: "" }, async (values) => {
    await resetPassword({ ...values, token: params.get("token"), email: params.get("email") });
    navigate("/login", { replace: true, state: { notice: "Your password was changed. You can now log in." } });
  });
  const linkError = form.errors.token || form.errors.email;

  return (
    <AuthCard
      title="Choose a new password"
      form={form}
      submitLabel="Save the new password"
      busyLabel="Saving…"
      footer={<p><Link to="/forgot-password" className="text-link">Ask for a new link</Link></p>}
    >
      <Field label="New password (at least 8 characters)" error={form.errors.password}>
        <input type="password" autoComplete="new-password" autoFocus {...form.field("password")} />
      </Field>
      <Field label="Repeat the password">
        <input type="password" autoComplete="new-password" {...form.field("password_confirmation")} />
      </Field>
      {linkError && (
        <div className="form-banner form-banner-error" role="alert">This reset link is not valid or has expired</div>
      )}
    </AuthCard>
  );
}

export default ResetPassword;
