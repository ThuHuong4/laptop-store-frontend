import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const styles = {
    wrapper: "min-h-[85vh] flex items-center justify-center bg-slate-50 px-4 py-10",
    card: "bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100",
    title: "text-3xl font-black text-slate-800 text-center mb-2 uppercase tracking-wider",
    subTitle: "text-slate-500 mt-2 text-center mb-8 font-medium",
    label: "block text-xs font-bold text-slate-500 mb-2 ml-1 uppercase",
    input: "w-full p-4 border-2 border-slate-100 rounded-2xl focus:border-blue-500 bg-slate-50 outline-none transition-all placeholder:text-slate-300",
    button: "w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all transform active:scale-95 disabled:bg-slate-300",
    error: "bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm font-bold border border-red-100 text-center",
    link: "text-blue-600 font-bold hover:underline"
};

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await axios.post("http://localhost:8080/api/auth/login", {
                email,
                password
            });

            const userData = response.data;
            
            // Debug: Mở F12 xem dòng này để biết chính xác Role nằm ở đâu
            console.log("Dữ liệu từ Backend:", userData);

            // Lưu dữ liệu vào Context/LocalStorage
            await login(userData);

            // TRÍCH XUẤT ROLE (Xử lý mọi trường hợp lồng nhau)
            const rawRole = userData.role || userData.user?.role || (userData.roles && userData.roles[0]);
            const role = rawRole ? rawRole.toString().toUpperCase() : "";
            
            console.log("Role nhận diện được:", role);

            // ĐIỀU HƯỚNG
            if (role.includes("ADMIN")) {
                navigate("/admin");
            } else {
                navigate("/");
            }

        } catch (err) {
            setError(err.response?.data?.message || "Đăng nhập thất bại!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.card}>
                <h2 className={styles.title}>Đăng nhập</h2>
                
                {error && <div className={styles.error}>{error}</div>}

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className={styles.label}>Địa chỉ Email</label>
                        <input 
                            required
                            type="email" 
                            placeholder="example@gmail.com" 
                            className={styles.input}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2 ml-1">
                            <label className={styles.label}>Mật khẩu</label>
                            <Link to="#" className="text-xs font-bold text-blue-600 hover:underline">
                                Quên mật khẩu?
                            </Link>
                        </div>
                        <input 
                            required
                            type="password" 
                            placeholder="••••••••" 
                            className={styles.input}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button type="submit" disabled={loading} className={styles.button}>
                        {loading ? "ĐANG XỬ LÝ..." : "ĐĂNG NHẬP NGAY"}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                    <p className="text-slate-500 font-medium text-sm">
                        Chưa có tài khoản?{' '}
                        <Link to="/register" className={styles.link}>
                            Đăng ký ngay
                        </Link>
                    </p>
                    <button 
                        onClick={() => navigate("/")} 
                        className="mt-4 text-slate-400 text-xs font-bold hover:text-slate-600 transition-all uppercase tracking-widest"
                    >
                        ← Quay lại trang chủ
                    </button>
                </div>
            </div>
        </div>
    );
}