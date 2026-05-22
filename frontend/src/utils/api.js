const API_URL = 'http://localhost:5000/api';

export const apiCall = async (endpoint, method = 'GET', body = null, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    method,
    headers,
    ...options,
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));
    
    if (!response.ok) {
      return {
        success: false,
        status: response.status,
        message: data.message || 'An error occurred during the request.',
        errors: data.errors || null,
      };
    }

    return {
      success: true,
      status: response.status,
      ...data,
    };
  } catch (error) {
    console.error('API Call Network Error:', error);
    return {
      success: false,
      message: 'Network error. Please check if the backend server is running.',
      errors: null,
    };
  }
};
