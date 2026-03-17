import axios from "axios";

// Change this to your computer's IP address when testing on a physical device
// Find your IP: run "ipconfig" in terminal → look for IPv4 Address
const BASE_URL = "http://10.85.98.129:5001"; // replace with your actual IP
// If testing on emulator use: http://10.0.2.2:5001 (Android)
// If testing on web use: http://localhost:5001

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;

// Re-export helper API functions from the api folder
export * from './api/index';
