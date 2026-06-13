import axios from 'axios';

const rawApiBaseUrl = import.meta.env.VITE_API_URL?.trim();
const normalizedApiBaseUrl = rawApiBaseUrl
    ? rawApiBaseUrl.replace(/\/+$/, '').replace(/\/api$/, '')
    : '';

const API = axios.create({
    baseURL: normalizedApiBaseUrl ? `${normalizedApiBaseUrl}/api` : '/api',
});

// Attach token to every request
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('scentify_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 responses
API.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('scentify_token');
            localStorage.removeItem('scentify_user');
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const googleAuth = (data) => API.post('/auth/google', data);
export const forgotPassword = (data) => API.post('/auth/forgotpassword', data);
export const resetPassword = (token, data) => API.put(`/auth/resetpassword/${token}`, data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

// Products
export const getProducts = (params) => API.get('/products', { params });
export const getProduct = (id) => API.get(`/products/${id}`);
export const getRecommendations = (id) => API.get(`/products/${id}/recommendations`);
export const getFeaturedProduct = () => API.get('/products/featured');
export const getBrands = () => API.get('/products/brands');

// Orders
export const createOrder = (data) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/my-orders');

// Reviews
export const addReview = (productId, data) => API.post(`/reviews/${productId}`, data);
export const getProductReviews = (productId) => API.get(`/reviews/${productId}`);

// Wishlist
export const getWishlist = () => API.get('/wishlist');
export const addToWishlist = (productId) => API.post('/wishlist', { productId });
export const removeFromWishlist = (productId) => API.delete(`/wishlist/${productId}`);

// Coupons
export const validateCoupon = (data) => API.post('/coupons/validate', data);

// Admin
export const adminGetStats = () => API.get('/admin/stats');
export const adminGetUsers = () => API.get('/admin/users');
export const adminGetAllOrders = () => API.get('/orders');
export const adminUpdateOrderStatus = (id, data) => API.put(`/orders/${id}/status`, data);
export const adminCreateProduct = (data) => API.post('/products', data);
export const adminUpdateProduct = (id, data) => API.put(`/products/${id}`, data);
export const adminDeleteProduct = (id) => API.delete(`/products/${id}`);
export const adminSetFeatured = (id) => API.put(`/admin/featured/${id}`);
export const adminGetCoupons = () => API.get('/coupons');
export const adminCreateCoupon = (data) => API.post('/coupons', data);
export const adminUpdateCoupon = (id, data) => API.put(`/coupons/${id}`, data);
export const adminDeleteCoupon = (id) => API.delete(`/coupons/${id}`);
export const adminToggleBlockUser = (id) => API.put(`/admin/toggle-block/${id}`);
export const uploadImage = (formData) => API.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
});

// AI Recommendations
export const getAIRecommendations = (preferences) => API.post('/ai/recommend', preferences);
export const chatWithAi = (data) => API.post('/ai/chat', data);

export default API;
