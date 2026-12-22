// Set VITE_API_URL in .env to point the app at another API (e.g. a deployed one)
const API_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8001/api").replace(/\/$/, "");

/**
 * Small wrapper around fetch:
 *  - sends the request and parses the JSON
 *  - returns the "data" part of Laravel's { success, message, data } response
 *  - throws an Error (with .status and .errors) when the request fails
 */
async function request(path, { method = "GET", body, adminKey, params } = {}) {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
  }

  const headers = { Accept: "application/json" };
  if (adminKey) headers["X-Admin-Key"] = adminKey;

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

/** params: { q, brand_id, fuel, body_type, sort, limit } */
export const getModels = (params) => request("/models", { params });

/* ---------- Admin API ---------- */

export const checkAdminKey = (adminKey) => request("/admin/check", { adminKey });

export const createBrand = (formData, adminKey) =>
  request("/admin/brands", { method: "POST", body: formData, adminKey });

export const createModel = (formData, adminKey) =>
  request("/admin/models", { method: "POST", body: formData, adminKey });

export const updateModel = (id, formData, adminKey) => {
  // Laravel can't read a multipart PUT, so we POST and tell it the real method
  formData.append("_method", "PUT");
  return request(`/admin/models/${id}`, { method: "POST", body: formData, adminKey });
};

export const deleteModel = (id, adminKey) =>
  request(`/admin/models/${id}`, { method: "DELETE", adminKey });
