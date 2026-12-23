import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5163/api",
  headers: { "Content-Type": "application/json" },
});

export default api;