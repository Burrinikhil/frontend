// src/config/api.js
import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL, // change to your backend URL
});

export default api;
