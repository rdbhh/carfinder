import { Link, Navigate, useLocation } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import Field from "../components/Field";
import { homeFor, useAuth } from "../context/auth";
import { useForm } from "../hooks/useForm";

function Login() {
  const { user, login } = useAuth();
  const { state } = useLocation();
  const form = useForm({ email: "", password: "" }, login);

  // also runs right after a successful login
  if (user) return <Navigate to={state?.from || homeFor(user)} replace />;

  return (
    <AuthCard
      title="Log in"
      form={form}
      submitLabel="Log in"
      busyLabel="Logging in…"
      footer={<p>No account yet? <Link to="/register" className="text-link">Sign up</Link></p>}
    >
      {state?.notice && <div className="form-banner form-banner-success" role="status">{state.notice}</div>}
      <Field label="Email" error={form.errors.email}>
        <input type="email" autoComplete="email" autoFocus {...form.field("email")} />
      </Field>
      <Field label="Password" error={form.errors.password}>
        <input type="password" autoComplete="current-password" {...form.field("password")} />
      </Field>
      <p><Link to="/forgot-password" className="text-link">Forgot your password?</Link></p>
    </AuthCard>
  );
}

export default Login;
