import { Link, Navigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import Field from "../components/Field";
import { homeFor, useAuth } from "../context/auth";
import { useForm } from "../hooks/useForm";

const ROLES = [
  { value: "visitor", label: "I'm looking for a car" },
  { value: "seller", label: "I want to sell cars" },
];

function Register() {
  const { user, register } = useAuth();
  const form = useForm(
    { name: "", email: "", password: "", password_confirmation: "", role: "visitor" },
    register
  );
  const role = form.field("role");

  if (user) return <Navigate to={homeFor(user)} replace />;

  return (
    <AuthCard
      title="Create an account"
      form={form}
      submitLabel="Sign up"
      busyLabel="Creating your account…"
      footer={<p>Already have an account? <Link to="/login" className="text-link">Log in</Link></p>}
    >
      <fieldset className="role-choice">
        <legend className="form-label">What brings you here?</legend>
        {ROLES.map(({ value, label }) => (
          <label key={value}>
            <input type="radio" name="role" value={value} checked={role.value === value} onChange={role.onChange} />
            {label}
          </label>
        ))}
        {form.errors.role && <span className="form-error">{form.errors.role}</span>}
      </fieldset>
      <Field label="Name" error={form.errors.name}>
        <input autoComplete="name" {...form.field("name")} />
      </Field>
      {form.values.role === "seller" && <p className="field-note">Your name is shown on the cars you post.</p>}
      <Field label="Email" error={form.errors.email}>
        <input type="email" autoComplete="email" {...form.field("email")} />
      </Field>
      <Field label="Password (at least 8 characters)" error={form.errors.password}>
        <input type="password" autoComplete="new-password" {...form.field("password")} />
      </Field>
      <Field label="Repeat the password">
        <input type="password" autoComplete="new-password" {...form.field("password_confirmation")} />
      </Field>
    </AuthCard>
  );
}

export default Register;
