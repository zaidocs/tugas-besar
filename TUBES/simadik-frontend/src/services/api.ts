import axios from 'axios';

const api = axios.create({
  baseURL: 'https://simadik.sisteminformasikotacerdas.id/simadik-api/api',
});

export default api;