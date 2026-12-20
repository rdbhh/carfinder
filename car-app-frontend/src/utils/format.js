export const FUELS = ["Gasoline", "Diesel", "Hybrid", "Electric"];
export const BODY_TYPES = ["SUV", "Sedan", "Hatchback", "Coupe", "Convertible", "Wagon", "Truck", "Van"];
export const TRANSMISSIONS = ["Automatic", "Manual"];

export const formatPrice = (n) =>
  n == null || n === "" ? null : `$${Number(n).toLocaleString("en-US")}`;

/** "$65,000 – $95,000", a single price, or a fallback when there is no price */
export const formatRange = (min, max) => {
  const a = formatPrice(min);
  const b = formatPrice(max);
  if (a && b && min !== max) return `${a} – ${b}`;
  return a || b || "Price on request";
};

/** Brand logos are stored either as a file name ("bmw.png") or as a full URL */
export const logoUrl = (logo) => {
  if (!logo) return null;
  if (/^(https?:)?\/\//.test(logo) || logo.startsWith("/")) return logo;
  return `/logos/${logo}`;
};

export const fuelIcon = {
  Gasoline: "⛽",
  Diesel: "🛢️",
  Hybrid: "🔋",
  Electric: "⚡",
};

/** Stable hue (0-359) for a string, used to colour image placeholders */
export const hueFromString = (text = "") => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
};

/** Monthly payment for a loan (standard amortisation formula) */
export const monthlyPayment = (price, downPct, months, aprPct) => {
  const principal = price * (1 - downPct / 100);
  const r = aprPct / 100 / 12;
  if (months <= 0) return 0;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
};
