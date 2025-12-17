import axios from 'axios';

// Ganti URL ini dengan base URL API kamu
const api = axios.create({
  baseURL: process.env.BASE_API_URL || 'https://siprenpas.my.id/api',
  //baseURL: process.env.BASE_API_URL || 'http://localhost:8000/api',
  timeout: 10000, // 10 detik timeout
  headers: {
    'Content-Type': 'application/json',
    // Tambahkan header lain jika perlu
  },
});

// const apiToken = axios.create({
//   baseURL: process.env.BASE_API_URL || 'http://localhost:8000/api',
//   timeout: 10000, // 10 detik timeout
//   headers: {
//     'Content-Type': 'application/json',
//     'Authorization': `Bearer ${localStorage.getItem('token')}`,
//     // Tambahkan header lain jika perlu
//   },
// });

// (Opsional) Tambah interceptor untuk request/response jika perlu
api.interceptors.request.use(config => {
  // Misal: tambahkan token auth jika ada
  // Cek apakah kita di browser (client-side)
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    // Handle error global
    if (error.response && error.response.status === 401) {
      // Jangan redirect jika di halaman register
      if (typeof window !== 'undefined' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    
    // Untuk 404, tetap reject error tapi tidak perlu di-log di interceptor
    // Biarkan component yang handle error message sesuai konteks
    // (jangan log 404 di console karena ini expected behavior saat data tidak ada)
    
    return Promise.reject(error);
  }
);

// (Opsional) Tambah interceptor untuk request/response jika perlu
// api.interceptors.request.use(config => {
//   // Misal: tambahkan token auth jika ada
//   return config;
// });

// api.interceptors.response.use(
//   response => response,
//   error => {
//     // Handle error global
//     return Promise.reject(error);
//   }
// );

export default api;
