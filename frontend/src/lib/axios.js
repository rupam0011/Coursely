// src/lib/axios.js
import axios from 'axios';

const api = axios.create({
baseURL: process.env.NEXT_PUBLIC_API_URL || 'https://coursely-g3mq.onrender.com/api',
});

// This "interceptor" runs right before every single API request you make.
api.interceptors.request.use(
  (config) => {
    // We check if we are in the browser (localStorage doesn't exist on the Next.js server)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      
      // If the user is logged in, attach the token to the Headers automatically!
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;