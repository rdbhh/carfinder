export const FUELS = ["Gasoline", "Diesel", "Hybrid", "Electric"];
export const BODY_TYPES = ["SUV", "Sedan", "Hatchback", "Coupe", "Convertible", "Wagon", "Truck", "Van"];
export const TRANSMISSIONS = ["Automatic", "Manual"];

export const REQUEST_TYPES = { test_drive: "Test drive", contact: "Question" };

export const formatDay = (value) =>
  new Date(value).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });

export const formatPrice = (n) =>
  n == null || n === "" ? null : `$${Number(n).toLocaleString("en-US")}`;

/** "$65,000 – $95,000", a single price, or a fallback when there is no price */
export const formatRange = (min, max) => {
  const a = formatPrice(min);
  const b = formatPrice(max);
  if (a && b && min !== max) return `${a} – ${b}`;
  return a || b || "Price on request";
};

/** The spec sheet of a car, always the same rows in the same order (a value can be missing). */
export const carSpecs = (car) => [
  { label: "Year", value: car.year },
  { label: "Fuel", value: car.fuel },
  { label: "Body type", value: car.body_type },
  { label: "Power", value: car.horsepower && `${car.horsepower} hp` },
  { label: "Seats", value: car.seats },
  { label: "Transmission", value: car.transmission },
];

/** Laravel validation errors look like { field: ["message", ...] }; keep the first message of each field. */
export const firstErrors = (errors) =>
  Object.fromEntries(Object.entries(errors || {}).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));

/** Brand logos are stored either as a file name ("bmw.png") or as a full URL */
export const logoUrl = (logo) => {
  if (!logo) return null;
  if (/^(https?:)?\/\//.test(logo) || logo.startsWith("/")) return logo;
  return `/logos/${logo}`;
};

/** Monthly payment for a loan (standard amortisation formula) */
export const monthlyPayment = (price, downPct, months, aprPct) => {
  const principal = price * (1 - downPct / 100);
  const r = aprPct / 100 / 12;
  if (months <= 0) return 0;
  if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
};
