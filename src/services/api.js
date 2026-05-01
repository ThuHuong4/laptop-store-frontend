import axios from 'axios';

const API_BASE_URL = "http://localhost:8080/api";

const api = axios.create({ 
    baseURL: API_BASE_URL 
});

// 1. Tự động gắn Token vào Header cho mọi yêu cầu (Quan trọng cho bảo mật)
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));

// --- 2. API SẢN PHẨM (Công khai) ---
export const getAllProducts = () => api.get("/products").then(res => res.data);
export const getProductById = (id) => api.get(`/products/${id}`).then(res => res.data);

// --- 3. API GIỎ HÀNG (Bắt buộc Login) ---
export const getCart = () => api.get("/cart").then(res => res.data);

export const addToCart = (productId, quantity) => 
    api.post("/cart/add", { productId, quantity }).then(res => res.data);

export const updateCartItem = (id, quantity) => 
    api.put(`/cart/update/${id}`, { quantity }).then(res => res.data);

export const removeFromCart = (id) => 
    api.delete(`/cart/remove/${id}`).then(res => res.data);

// --- 4. API ĐƠN HÀNG (Bắt buộc Login) ---
// Tên hàm đổi thành getOrders để khớp với file OrderHistory.js và sửa lỗi "not found"
export const createOrder = (orderData) => api.post("/orders/place", orderData).then(res => res.data);
export const getOrders = () => api.get("/orders").then(res => res.data); 

// --- 5. API ADMIN ---
export const getAllOrdersAdmin = () => api.get("/orders/admin/all").then(res => res.data);
export const updateOrderStatus = (id, status) => api.put(`/orders/admin/${id}/status`, { status }).then(res => res.data);

export default api;