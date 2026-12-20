/** Grey animated placeholders shown while data is loading. */
export function CardSkeletons({ count = 6 }) {
  return (
    <div className="grid" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div className="car-card skeleton-card" key={i}>
          <div className="skeleton skeleton-media" />
          <div className="car-card-body">
            <div className="skeleton skeleton-line short" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line medium" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function BrandSkeletons({ count = 8 }) {
  return (
    <div className="brand-grid" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div className="brand-card skeleton-card" key={i}>
          <div className="skeleton skeleton-circle" />
          <div className="skeleton skeleton-line medium" />
        </div>
      ))}
    </div>
  );
}
