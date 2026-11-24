import axios from "axios";

const API_URL =
  process.env.REACT_APP_API_URL ||
  `http://${process.env.REACT_APP_BACKEND_HOST || "localhost"}:${process.env.REACT_APP_BACKEND_PORT || "4440"}`;

const instance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
});

instance.interceptors.request.use((config) => {
  const token = window.localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default instance;
