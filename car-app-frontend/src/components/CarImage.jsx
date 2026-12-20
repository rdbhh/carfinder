import { useState } from "react";
import { hueFromString } from "../utils/format";

/**
 * Shows a car picture. If there is no picture (or it fails to load) it shows a
 * coloured placeholder with the brand and model name instead of a broken image.
 */
function CarImage({ src, name, brand, className = "" }) {
  // Remember which src failed, so a new src gets a fresh try
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;

  if (failed) {
    const hue = hueFromString(`${brand} ${name}`);
    return (
      <div
        className={`car-image car-image-placeholder ${className}`}
        style={{
          background: `linear-gradient(135deg, hsl(${hue} 70% 92%), hsl(${(hue + 40) % 360} 65% 82%))`,
        }}
        role="img"
        aria-label={`${brand ? brand + " " : ""}${name}`}
      >
        <span className="placeholder-icon" aria-hidden="true">🚗</span>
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
      loading="lazy"
      onError={() => setFailedSrc(src)}
    />
  );
}

export default CarImage;
