import axios from "axios";

const baseURL = process.env.TEST_API_URL || "http://localhost:4440";

const instance = axios.create({
  baseURL,
  timeout: 10000,
});

export default instance;
