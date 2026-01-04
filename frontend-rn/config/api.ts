import { AUTH as auth } from './firebase';

const API_URL = 'http://192.168.1.69:3000'; 

export const fetchWithAuth = async (endpoint: string, options: RequestInit = {}) => {
  // 1. Obtenemos el usuario actual
  const user = auth.currentUser;
  
  // 2. Si existe, pedimos su token reciente
  const token = user ? await user.getIdToken() : '';

  // 3. Hacemos la petición al Backend inyectando el token
  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`, 
      'Content-Type': 'application/json',
    },
  });
};