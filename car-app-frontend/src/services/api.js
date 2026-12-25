// Set VITE_API_URL in .env to point the app at another API (e.g. a deployed one)
const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api").replace(/\/$/, "");

const TOKEN_STORAGE = "carfinder-token";

// Kept in memory too, so logging in still works when storage is blocked
let token = null;
try {
  token = localStorage.getItem(TOKEN_STORAGE);
} catch {
  /* storage blocked */
}

export const getToken = () => token;

export function setToken(value) {
  token = value;
  try {
    if (value) localStorage.setItem(TOKEN_STORAGE, value);
    else localStorage.removeItem(TOKEN_STORAGE);
  } catch {
    /* storage blocked: the login just won't survive a page reload */
  }
}

let sessionEnded = () => {};
/** `callback` runs when the server no longer accepts our token. */
export const onSessionEnded = (callback) => {
  sessionEnded = callback;
};

/**
 * Small wrapper around fetch:
 *  - sends the request and parses the JSON
 *  - returns the "data" part of Laravel's { success, message, data } response
 *  - throws an Error (with .status and .errors) when the request fails
 */
async function request(path, { method = "GET", body, params } = {}) {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
  }

  const headers = { Accept: "application/json" };
  const sentToken = token;
  if (sentToken) headers.Authorization = `Bearer ${sentToken}`;

  // JSON is sent as JSON; FormData (file uploads) is left to the browser
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, { method, headers, body });
  } catch {
    throw new Error("Cannot reach the server. Make sure the backend is running.");
  }

  let json = null;
  try {
    json = await res.json();
  } catch {
    /* response was not JSON */
  }

  // only if it is still the current token: a late answer must not end a newer login
  if (res.status === 401 && sentToken && sentToken === token) {
    setToken(null);
    sessionEnded();
  }

  if (!res.ok) {
    const error = new Error(json?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.errors = json?.errors || null;
    throw error;
  }

  return json && "data" in json ? json.data : json;
}

/* ---------- Public API ---------- */

export const getBrands = () => request("/brands");

export const getBrandById = (id) => request(`/brands/${id}`);

export const getModelsByBrand = (brandId) => request(`/brands/${brandId}/models`);

export const getModelById = (id) => request(`/models/${id}`);

/** params: { ids, q, brand_id, fuel, body_type, sort, limit } */
export const getModels = (params) => request("/models", { params });

/** values: { type: "contact" | "test_drive", name, email, phone, preferred_date, message } */
export const sendCarRequest = (carId, values) => request(`/models/${carId}/requests`, { method: "POST", body: values });

/* ---------- Accounts ---------- */

export const register = (values) => request("/auth/register", { method: "POST", body: values });

export const login = (values) => request("/auth/login", { method: "POST", body: values });

export const logout = () => request("/auth/logout", { method: "POST" });

export const getMe = () => request("/auth/me");

export const forgotPassword = (values) => request("/auth/forgot-password", { method: "POST", body: values });

export const resetPassword = (values) => request("/auth/reset-password", { method: "POST", body: values });

/* ---------- Favorites of the logged-in account (each returns the full list of car ids) ---------- */

export const getFavorites = () => request("/favorites");

export const addFavorites = (ids) => request("/favorites", { method: "POST", body: { ids } });

export const removeFavorite = (id) => request(`/favorites/${id}`, { method: "DELETE" });

export const clearFavorites = () => request("/favorites", { method: "DELETE" });

/* ---------- Sellers (their own cars) and admins (every car) ---------- */

export const getMyModels = () => request("/my/models");

/** A seller gets the requests about their own cars, an admin gets all of them. */
export const getCarRequests = () => request("/requests");

export const createModel = (formData) => request("/models", { method: "POST", body: formData });

export const updateModel = (id, formData) => {
  // Laravel can't read a multipart PUT, so we POST and tell it the real method
  formData.append("_method", "PUT");
  return request(`/models/${id}`, { method: "POST", body: formData });
};

export const deleteModel = (id) => request(`/models/${id}`, { method: "DELETE" });

/* ---------- Admins only ---------- */

export const createBrand = (formData) => request("/brands", { method: "POST", body: formData });
