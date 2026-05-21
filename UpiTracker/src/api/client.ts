import axios from 'axios';

const API_BASE_URL = 'http://10.0.2.2:8000'; // Android emulator localhost

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;