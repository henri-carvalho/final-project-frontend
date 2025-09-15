const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('token');
  const headers = options.headers || {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const url = `${API_URL}${path}`;
  
  console.log('apiFetch:', { 
    url, 
    method: options.method || 'GET',
    hasToken: !!token,
    API_URL 
  });
  
  try {
    const res = await fetch(url, { 
      ...options, 
      headers,
      mode: 'cors' // Explicitamente definir CORS
    });
    
    console.log('Response:', {
      status: res.status,
      statusText: res.statusText,
      ok: res.ok,
      url: res.url
    });
    
    return res;
  } catch (err) {
    console.error('Erro no fetch:', {
      error: err.message,
      url,
      API_URL,
      hasToken: !!token
    });
    throw err;
  }
}
