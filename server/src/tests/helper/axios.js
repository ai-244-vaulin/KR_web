import axios from "axios";

const DOMAIN_OR_IP = "localhost";
const PORT = 4440;

const instance = axios.create({
    baseURL: `http://${DOMAIN_OR_IP}:${PORT}`,
});

export default instance;
