import axios from "axios";

const instance = axios.create({
  baseURL: "/api", // Uses the Vite Proxy
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor: Add Token to Requests
instance.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.token) {
      config.headers["Authorization"] = "Bearer " + user.token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default instance;