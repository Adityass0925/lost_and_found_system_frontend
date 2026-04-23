// src/api.js
import axios from 'axios';

const API = axios.create({ 
    // Updated to your live Render URL
    baseURL: 'https://lost-and-found-system-backend-bmg2.onrender.com/api' 
});

API.interceptors.request.use((req) => {
    const token = localStorage.getItem('token');
    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
});

export default API;