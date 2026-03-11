import axios from 'axios';

const api = axios.create({
  baseURL: ' https://unsuggestible-chattiest-reginald.ngrok-free.dev', // ← replace with YOUR ngrok URL
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

export default api;