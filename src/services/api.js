import axios from 'axios';

const API_BASE = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// AUTH ENDPOINTS
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// USER ENDPOINTS
export const userAPI = {
  getCurrentUser: () => api.get('/users/me'),
  updateUser: (userData) => api.put('/users/update', userData),
};

// LOCATION ENDPOINTS
export const locationAPI = {
  detect: async () => {
    try {
      return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error('Geolocation is not supported'));
          return;
        }
        
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              address: `Detected Location (${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)})`
            };
            resolve({ data: location });
          },
          (error) => {
            reject(new Error('Location detection failed: ' + error.message));
          },
          { timeout: 10000 }
        );
      });
    } catch (error) {
      throw error;
    }
  },
  
  geocode: async (address) => {
    try {
      const mockLocation = {
        address: address,
        lat: 21.1190 + (Math.random() - 0.5) * 0.1,
        lng: 79.0704 + (Math.random() - 0.5) * 0.1
      };
      return { data: mockLocation };
    } catch (error) {
      throw error;
    }
  }
};

// PROVIDER ENDPOINTS
export const providerAPI = {
  registerProvider: (providerData) => api.post('/providers/register', providerData),
  getAllProviders: () => api.get('/providers'),
  searchProviders: (category, location) => api.get(`/providers/search?category=${category || ''}&location=${location || ''}`),
  searchWithinRadius: (category, latitude, longitude, radiusKm) => 
    api.get(`/providers/search/radius?category=${category || ''}&latitude=${latitude}&longitude=${longitude}&radiusKm=${radiusKm}`),
  getProvidersWithDistance: (category, latitude, longitude) => 
    api.get(`/providers/with-distance?category=${category || ''}&latitude=${latitude}&longitude=${longitude}`),
  getNearbyProviders: (latitude, longitude, maxDistance) => 
    api.get(`/providers/nearby?latitude=${latitude}&longitude=${longitude}${maxDistance ? `&maxDistance=${maxDistance}` : ''}`),
  getNearbyByCategory: (category, latitude, longitude, maxDistance) => 
    api.get(`/providers/nearby/category?category=${category || ''}&latitude=${latitude}&longitude=${longitude}${maxDistance ? `&maxDistance=${maxDistance}` : ''}`),
  getAllCategories: () => api.get('/providers/categories'),
  createCategory: (name) => api.post('/providers/categories?name=' + name),
};

// In the providerServicesAPI section, make sure you have:
export const providerServicesAPI = {
  addService: (serviceData) => api.post('/provider-services', serviceData),
  getMyServices: () => api.get('/provider-services/my-services'),
  getProviderServices: (providerId) => api.get(`/provider-services/provider/${providerId}`),
  searchServices: (serviceName) => api.get(`/provider-services/search?serviceName=${serviceName}`),
  getAllServices: () => api.get('/provider-services'),
};

// BOOKING ENDPOINTS
export const bookingsAPI = {
  createBooking: (providerId, dateTime) => 
    api.post(`/bookings?providerId=${providerId}&dateTime=${dateTime}`),
  
  createBookingWithService: (providerId, serviceId, dateTime, userNotes, serviceAddress) => 
    api.post(`/bookings/with-service?providerId=${providerId}&serviceId=${serviceId}&dateTime=${dateTime}&userNotes=${userNotes}&serviceAddress=${serviceAddress}`),
  
  getUserBookings: () => api.get('/bookings/user'),
  
  getProviderBookings: () => api.get('/bookings/provider'),
  
  updateBookingStatus: (id, status) => 
    api.put(`/bookings/${id}/status?status=${status}`),
  
  cancelBooking: (id) => api.put(`/bookings/${id}/cancel`),
};

// Test connection
export const testConnection = async () => {
  try {
    const response = await api.get('/providers/categories');
    console.log('✅ Backend connected:', response.status);
    return true;
  } catch (error) {
    console.log('⚠️ Backend connection failed:', error.message);
    return false;
  }
};