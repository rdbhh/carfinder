import { useState } from "react";
import { logoUrl } from "../utils/format";

/** Brand logo with a letter-in-a-circle fallback when the file is missing. */
function BrandLogo({ brand, size = 72, className = "" }) {
  const src = logoUrl(brand?.logo);
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;

  if (failed) {
    return (
      <div
        className={`brand-logo brand-logo-fallback ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.42 }}
        aria-hidden="true"
      >
        {brand?.name?.charAt(0) || "?"}
      </div>
    );
  }

  return (
    <img
      className={`brand-logo ${className}`}
      src={src}
      alt={brand.name}
      style={{ height: size, maxWidth: "100%" }}
      onError={() => setFailedSrc(src)}
    />
  );
}

export default BrandLogo;
