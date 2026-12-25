import { Link, useLocation } from "react-router-dom";
import { MAX_COMPARE, useCompare } from "../context/compare";

/** Bar at the bottom of every page while cars are picked, except on the compare page itself. */
function CompareTray() {
  const { count, clearCompared } = useCompare();
  const { pathname } = useLocation();

  if (count === 0 || pathname === "/compare") return null;

  return (
    <aside className="compare-tray" aria-label="Cars to compare">
      <div className="compare-tray-inner">
        <p role="status">
          {count === 1 ? "1 car picked. Pick another to compare." : `${count} of ${MAX_COMPARE} cars picked`}
        </p>
        <button type="button" className="btn btn-sm btn-ghost" onClick={clearCompared}>Clear</button>
        {count > 1 && <Link to="/compare" className="btn btn-sm btn-primary">Compare</Link>}
      </div>
    </aside>
  );
}

export default CompareTray;
