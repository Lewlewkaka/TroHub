const BASE_URL = "http://localhost:8000";

const getToken = () => {
  try {
    const userStr = localStorage.getItem("trohub_user");
    return userStr ? JSON.parse(userStr)?.access_token : null;
  } catch {
    return null;
  }
};

async function request(endpoint, options = {}) {
  const token = getToken();

  const { params, ...requestOptions } = options;
  const query = params ? new URLSearchParams(params).toString() : "";
  const url = query
    ? `${BASE_URL}${endpoint}${endpoint.includes("?") ? "&" : "?"}${query}`
    : `${BASE_URL}${endpoint}`;

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  const config = {
    ...requestOptions,
    headers,
  };

  if (
    config.body &&
    typeof config.body === "object" &&
    !(config.body instanceof FormData)
  ) {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(url, config);

    if (response.status === 204) return null;

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        localStorage.removeItem("trohub_user");
        if (window.location.pathname !== "/login") {
          window.location.assign("/login");
        }
      }

      const detail = data?.detail;
      let errorMessage;
      if (Array.isArray(detail)) {
        errorMessage = detail.map((item) => item?.msg || String(item)).join("; ");
      } else if (detail && typeof detail === "object") {
        errorMessage = detail.msg || JSON.stringify(detail);
      } else {
        errorMessage = detail || data?.message || `Lỗi HTTP ${response.status}`;
      }
      throw new Error(errorMessage);
    }

    return data;
  } catch (error) {
    if (error.name === "TypeError" && error.message === "Failed to fetch") {
      throw new Error("Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng!");
    }
    throw error;
  }
}

const api = {
  get: (endpoint, options) => request(endpoint, { method: "GET", ...options }),
  post: (endpoint, body, options) =>
    request(endpoint, { method: "POST", body, ...options }),
  put: (endpoint, body, options) =>
    request(endpoint, { method: "PUT", body, ...options }),
  patch: (endpoint, body, options) =>
    request(endpoint, { method: "PATCH", body, ...options }),
  delete: (endpoint, options) =>
    request(endpoint, { method: "DELETE", ...options }),
};

export default api;
