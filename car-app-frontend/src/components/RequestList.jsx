import { Link } from "react-router-dom";
import { REQUEST_TYPES, formatDay } from "../utils/format";
import ErrorMessage from "./ErrorMessage";

/** Contact and test drive requests. `requests` is the result of useAsync. */
function RequestList({ requests: { data, loading, error, reload } }) {
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  return (
    <div className="table-wrap">
      <table className="admin-table request-table">
        <thead>
          <tr>
            <th>Received</th>
            <th>Car</th>
            <th>Request</th>
            <th>From</th>
          </tr>
        </thead>
        <tbody>
          {loading && !data && <tr><td colSpan="4" className="table-message">Loading…</td></tr>}
          {data?.length === 0 && <tr><td colSpan="4" className="table-message">No requests yet</td></tr>}
          {data?.map((r) => (
            <tr key={r.id}>
              <td>{formatDay(r.created_at)}</td>
              <td>
                {r.car_model_id
                  ? <Link to={`/models/${r.car_model_id}`} className="text-link">{r.car_name}</Link>
                  : <strong>{r.car_name}</strong>}
                {!r.car_model_id && <div className="table-sub">No longer on the site</div>}
                {r.seller && <div className="table-sub">Listed by {r.seller.name}</div>}
              </td>
              <td>
                <strong>{REQUEST_TYPES[r.type]}</strong>
                {r.preferred_date && <div className="table-sub">Preferred day: {formatDay(`${r.preferred_date}T00:00`)}</div>}
                {r.message && <p className="request-message">{r.message}</p>}
              </td>
              <td>
                <strong>{r.name}</strong>
                <div><a href={`mailto:${r.email}`} className="text-link">{r.email}</a></div>
                {r.phone && <div><a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="text-link">{r.phone}</a></div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RequestList;
