import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";

// Pages
import Home from "./pages/User/Home";
import ProductDetail from "./pages/User/ProductDetail";
import Cart from "./pages/User/Cart";
import Checkout from "./pages/User/Checkout";
import OrderHistory from "./pages/User/OrderHistory";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import AdminDashboard from './pages/Admin/AdminDashboard';
import ProductAdmin from "./pages/Admin/ProductAdmin";
import OrderAdmin from "./pages/Admin/OrderAdmin";

// --- THÀNH PHẦN BẢO VỆ ĐƯỜNG DẪN ---

// Bảo vệ Admin (Chỉ ADMIN mới vào được)
const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  
  // Trích xuất Role linh hoạt để khớp với mọi cấu trúc Backend
  const userRole = user?.role || user?.user?.role || (user?.roles && user?.roles[0]);
  const roleName = userRole ? userRole.toString().toUpperCase() : "";

  console.log("Kiểm tra quyền Admin cho Route:", roleName);

  if (!user || !roleName.includes("ADMIN")) {
    return <Navigate to="/login" />;
  }
  return children;
};

// Bảo vệ User (Phải đăng nhập mới được vào)
const UserRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  return children;
};

function AppContent() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Routes>
        {/* --- 1. ROUTES CÔNG KHAI (Ai cũng vào được) --- */}
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* --- 2. DÀNH CHO USER (Cần đăng nhập) --- */}
        <Route path="/cart" element={<UserRoute><Cart /></UserRoute>} />
        <Route path="/checkout" element={<UserRoute><Checkout /></UserRoute>} />
        <Route path="/history" element={<UserRoute><OrderHistory /></UserRoute>} />

        {/* --- 3. DÀNH CHO ADMIN (Cần quyền ADMIN) --- */}
        {/* Trang chủ Admin */}
        <Route path="/admin" element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        } />
        {/* Quản lý sản phẩm */}
        <Route path="/admin/products" element={
          <AdminRoute>
            <ProductAdmin />
          </AdminRoute>
        } />
        {/* Quản lý đơn hàng */}
        <Route path="/admin/orders" element={
          <AdminRoute>
            <OrderAdmin />
          </AdminRoute>
        } />

        {/* Mặc định nếu sai đường dẫn thì về Home */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;