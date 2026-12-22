import { Signpost } from "lucide-react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="page-container">
      <div className="empty-state">
        <Signpost className="empty-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
        <h3>Page not found</h3>
        <p>That road doesn't lead anywhere</p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    </div>
  );
}

export default NotFound;
