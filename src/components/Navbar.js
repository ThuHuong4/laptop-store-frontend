import { ShoppingCart, LogOut, ShieldCheck, History, Laptop } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const styles = {
  nav: "bg-slate-900 text-white shadow-xl p-4 flex justify-between items-center px-10 sticky top-0 z-50",
  logo: "text-2xl font-black text-blue-400 tracking-tighter flex items-center gap-2",
  menu: "flex gap-8 items-center font-medium",
  adminLink: "flex items-center gap-1 text-orange-400 border border-orange-400 px-3 py-1 rounded-lg hover:bg-orange-400 hover:text-white transition-all",
  userGroup: "flex items-center gap-4 border-l pl-6 border-slate-700",
  authGroup: "flex items-center gap-3 border-l pl-6 border-slate-700",
  loginBtn: "bg-blue-600 px-5 py-2 rounded-xl font-bold hover:bg-blue-700 transition-all",
  registerBtn: "border-2 border-slate-700 px-5 py-2 rounded-xl font-bold hover:border-blue-500 hover:text-blue-400 transition-all text-slate-300",
  adminBadge: "text-[10px] font-black uppercase px-2 py-0.5 rounded-md text-white bg-red-600"
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation(); // Lấy đường dẫn hiện tại để ẩn/hiện menu

  // Kiểm tra quyền Admin
  const isAdmin = user?.role === 'ADMIN' || 
                  user?.role === 'ROLE_ADMIN' || 
                  user?.user?.role === 'ADMIN' || 
                  user?.user?.role === 'ROLE_ADMIN';

  // Kiểm tra xem có đang ở trang Admin hay không
  const isAtAdminPage = location.pathname.startsWith("/admin");

  const displayName = isAdmin ? "Admin" : (user?.username || user?.user?.username || "Guest");

  return (
    <nav className={styles.nav}>
      <Link to="/" className={styles.logo}>
        <Laptop size={28} /> LAPTOP STORE
      </Link>
      
      <div className={styles.menu}>
        {/* --- 1. CHỈ HIỆN KHI KHÔNG PHẢI ADMIN HOẶC KHÔNG Ở TRANG QUẢN LÝ --- */}
        {!isAtAdminPage && (
          <>
            <Link to="/" className="hover:text-blue-400">Trang chủ</Link>
            
            {isAdmin && (
              <Link to="/admin" className={styles.adminLink}>
                <ShieldCheck size={18}/> Quản trị
              </Link>
            )}

            <Link to="/cart" className="flex items-center gap-1 hover:text-blue-400 transition-colors">
              <ShoppingCart size={20} /> Giỏ hàng
            </Link>

            {user && (
              <Link to="/history" className="flex items-center gap-1 hover:text-blue-400 transition-colors">
                <History size={18} /> Lịch sử
              </Link>
            )}
          </>
        )}

        {/* --- 2. PHẦN THÔNG TIN TÀI KHOẢN (LUÔN HIỆN) --- */}
        {user ? (
          <div className={styles.userGroup}>
            <div className="flex items-center gap-3">
               <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-white shadow-lg ${isAdmin ? 'bg-red-500' : 'bg-indigo-600'}`}>
                  {displayName.charAt(0).toUpperCase()}
               </div>

               <div className="flex flex-col items-start leading-tight">
                  <span className="text-sm font-bold text-slate-100 italic">
                    {displayName}
                  </span>
                  {isAdmin && <span className={styles.adminBadge}>Quản trị viên</span>}
               </div>
            </div>

            <button onClick={logout} className="text-red-400 hover:text-red-300 flex items-center gap-1 font-bold ml-2 border-l pl-4 border-slate-700">
              <LogOut size={18}/> Thoát
            </button>
          </div>
        ) : (
          <div className={styles.authGroup}>
            <Link to="/register" className={styles.registerBtn}>Đăng ký</Link>
            <Link to="/login" className={styles.loginBtn}>Đăng nhập</Link>
          </div>
        )}
      </div>
    </nav>
  );
}