import { useState } from "react";
import { CarFront } from "lucide-react";

/**
 * Shows a car picture. If there is no picture (or it fails to load) it shows a
 * quiet placeholder with the brand and model name instead of a broken image.
 */
function CarImage({ src, name, brand, className = "", eager = false }) {
  // Remember which src failed, so a new src gets a fresh try
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;

  if (failed) {
    return (
      <div
        className={`car-image car-image-placeholder ${className}`}
        role="img"
        aria-label={`${brand ? brand + " " : ""}${name}`}
      >
        <CarFront className="placeholder-icon" size={28} strokeWidth={1.5} aria-hidden="true" />
        {brand && <span className="placeholder-brand">{brand}</span>}
        <span className="placeholder-name">{name}</span>
      </div>
    );
  }

  return (
    <img
      className={`car-image ${className}`}
      src={src}
      alt={`${brand ? brand + " " : ""}${name}`}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailedSrc(src)}
    />
  );
}

export default CarImage;
