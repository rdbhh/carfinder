/** The centred card used by the log in, sign up and password pages. */
function AuthCard({ title, form, submitLabel, busyLabel, children, footer }) {
  return (
    <div className="page-container">
      <form className="auth-card" onSubmit={form.submit} noValidate>
        <h1>{title}</h1>
        {children}
        {form.banner && <div className="form-banner form-banner-error" role="alert">{form.banner}</div>}
        <button type="submit" className="btn btn-primary btn-block" disabled={form.busy}>
          {form.busy ? busyLabel : submitLabel}
        </button>
        {footer}
      </form>
    </div>
  );
}

export default AuthCard;
