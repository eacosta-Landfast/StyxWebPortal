import axios from 'axios';

// Base URL points to the API root used in the project.
const client = axios.create({
    baseURL: 'http://localhost:8074/api',
    timeout: 10000,
});

// Attach token from localStorage (key: auth_token) to Authorization header
client.interceptors.request.use(
    (config) => {
        try {
            const token = localStorage.getItem('auth_token');
            if (token) {
                config.headers = config.headers || {};
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (e) {
            // ignore localStorage errors
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor: on 401 clear token (simple handling)
client.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error?.response?.status === 401) {
            try {
                localStorage.removeItem('auth_token');
            } catch (e) { }
            // Optionally: broadcast an event or reload to re-authenticate
        }
        return Promise.reject(error);
    }
);

export default client;
