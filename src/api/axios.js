import axios from 'axios';

// ✅ الرابط يجي من .env (EXPO_PUBLIC_API_URL) وإلا نستعمل رابط Render
const RENDER_URL =
  process.env.EXPO_PUBLIC_API_URL || 'https://dztech-store-api.onrender.com/api';

const API = axios.create({
  baseURL: RENDER_URL,
  timeout: 30000, // Render المجاني ينعس، نعطيوه وقت يفيق
  headers: { 'Content-Type': 'application/json' },
});

// ----- JWT أوتوماتيك -----
let authToken = null;
let onUnauthorized = null;

export const setAuthToken = (token) => {
  authToken = token;
};

// AuthContext يسجل هنا دالة logout تتنفذ كي التوكن ينتهي (401)
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

API.interceptors.request.use(
  (config) => {
    if (authToken) {
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    // إذا كان عندنا توكن والسيرفر رد 401 => الجلسة انتهت
    if (error.response?.status === 401 && authToken && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default API;
