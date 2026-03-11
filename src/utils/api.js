const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;

    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include", // Include cookies for session
      ...options,
    };

    if (config.body && typeof config.body === "object") {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);

      // Handle empty responses
      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`,
        );
      }

      return data;
    } catch (error) {
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        throw new Error(
          "Unable to connect to server. Please check your connection.",
        );
      }
      throw error;
    }
  }

  async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: "GET" });
  }

  async post(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: "POST",
      body: data,
    });
  }

  async put(endpoint, data, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: "PUT",
      body: data,
    });
  }

  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: "DELETE" });
  }
}

export const api = new ApiClient(API_BASE_URL);

// Question API helpers
export const questionApi = {
  getAll: () => api.get("/questions"),
  getById: (id) => api.get(`/questions/${id}`),
  create: (data) => api.post("/questions", data),
  bulkCreate: (questions) => api.post("/questions/bulk", { questions }),
  update: (id, data) => api.put(`/questions/${id}`, data),
  delete: (id) => api.delete(`/questions/${id}`),
  getRandom: (count) => api.get(`/questions/random/${count}`),
};

// Game API helpers
export const gameApi = {
  create: (questionIds) => api.post("/game/create", { questionIds }),
  join: (gameCode, nickname) => api.post("/game/join", { gameCode, nickname }),
  getStatus: (gameCode) => api.get(`/game/${gameCode}/status`),
};

// History API helpers
export const historyApi = {
  getAll: () => api.get("/history"),
  getById: (id) => api.get(`/history/${id}`),
  getStats: () => api.get("/history/stats"),
  export: (id) => api.get(`/history/${id}/export`),
};
