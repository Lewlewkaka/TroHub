// src/utils/api.js
const BASE_URL = "http://localhost:8000";

// Hàm lấy token tự động
const getToken = () => {
  try {
    const userStr = localStorage.getItem("trohub_user");
    return userStr ? JSON.parse(userStr)?.access_token : null;
  } catch {
    return null;
  }
};

// Hàm xử lý chung (Core Function)
async function request(endpoint, options = {}) {
  const token = getToken();

  // Cấu hình headers mặc định
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  // Tự động stringify body nếu là object (trừ khi là FormData)
  if (
    config.body &&
    typeof config.body === "object" &&
    !(config.body instanceof FormData)
  ) {
    config.body = JSON.stringify(config.body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);

    // Nếu HTTP status là 204 No Content (thường gặp khi DELETE)
    if (response.status === 204) return null;

    const data = await response.json();

    // Nếu API trả về lỗi 4xx hoặc 5xx
    if (!response.ok) {
      // Ném ra lỗi kèm message từ BE (nếu có) hoặc status
      const detail = data?.detail;
      let errorMessage;
      if (Array.isArray(detail)) {
        // Lỗi validate 422 của FastAPI: detail là mảng object
        errorMessage = detail.map((item) => item?.msg || String(item)).join("; ");
      } else if (detail && typeof detail === "object") {
        errorMessage = detail.msg || JSON.stringify(detail);
      } else {
        errorMessage = detail || data?.message || `Lỗi HTTP ${response.status}`;
      }
      throw new Error(errorMessage);
    }

    return data; // Trả về data thô (JSON)
  } catch (error) {
    // Bắt lỗi mạng (rớt mạng, server sập)
    if (error.name === "TypeError" && error.message === "Failed to fetch") {
      throw new Error("Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng!");
    }
    throw error;
  }
}

// Export các method tiện dụng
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
