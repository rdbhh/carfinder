import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="page-container">
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">🛣️</div>
        <h3>Page not found</h3>
        <p>That road doesn't lead anywhere.</p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    </div>
  );
}

export default NotFound;
