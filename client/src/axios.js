import axios from "axios";

// Alternative valus here are set like this for debug-things. If you see this vaule (Ex. `nohostwereprovided`)
// then you know there is something wrong with env vars. That's why we have't set `localhost` or `3000` 
// as alter values.
let BACKEND_HOST = process.env.REACT_APP_BACKEND_CONTAINTER_NAME || "nohostwereprovided";
let BACKEND_PORT = process.env.REACT_APP_BACKEND_CONTAINER_PORT || "1";

// If you start react-app with `npm start` there is env var NODE_ENV
// with ALWAYS has value `development`. So here we use it for 
// development/debug purposes
if (process.env.NODE_ENV === "development") {
    BACKEND_HOST = "localhost";
    BACKEND_PORT = "4440";
}

const instance = axios.create({
    baseURL: `http://${BACKEND_HOST}:${BACKEND_PORT}`,
});

instance.interceptors.request.use((config) => {
    config.headers.Authorization = window.localStorage.getItem("token");
    return config;
})

export default instance;