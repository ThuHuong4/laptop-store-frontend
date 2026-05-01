import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const styles = {
    wrapper: "min-h-[85vh] flex items-center justify-center bg-slate-50 px-4 py-10",
    card: "bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100",
    title: "text-3xl font-black text-slate-800 text-center mb-2 uppercase",
    subTitle: "text-slate-500 mt-2 text-center mb-8 font-medium",
    label: "block text-xs font-bold text-slate-500 mb-2 ml-1 uppercase",
    input: "w-full p-4 border-2 border-slate-100 rounded-2xl focus:border-blue-500 bg-slate-50 outline-none transition-all placeholder:text-slate-300",
    button: "w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 shadow-lg transition-all transform active:scale-95 disabled:bg-slate-300",
    error: "bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm font-bold border border-red-100 text-center"
};

export default function Register() {
    const [formData, setFormData] = useState({
        username: '',
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Mật khẩu xác nhận không khớp!");
            return;
        }

        setLoading(true);

        try {
            await axios.post("http://localhost:8080/api/auth/register", {
                username: formData.username,
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password
            });

            alert("Đăng ký thành công! Hãy dùng Email để đăng nhập nhé.");
            navigate("/login");
        } catch (err) {
            setError(err.response?.data?.message || "Đăng ký thất bại. Email này có thể đã được sử dụng!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.card}>
                <h2 className={styles.title}>Đăng ký tài khoản</h2>

                {error && <div className={styles.error}>{error}</div>}

                <form onSubmit={handleRegister} className="space-y-5">
                    {/* Tên đăng nhập - Giữ lại vì DB yêu cầu nhưng bỏ ghi chú gây nhầm lẫn */}
                    <div>
                        <label className={styles.label}>Tên hiển thị (Username)</label>
                        <input 
                            type="text" required
                            className={styles.input} 
                            placeholder="Nhập tên tài khoản..."
                            onChange={(e) => setFormData({...formData, username: e.target.value})}
                        />
                    </div>

                    <div>
                        <label className={styles.label}>Họ và tên</label>
                        <input 
                            type="text" required
                            className={styles.input} 
                            placeholder="Nguyễn Văn A"
                            onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        />
                    </div>

                    {/* Email - Nhấn mạnh đây là cái dùng để Login */}
                    <div>
                        <label className={styles.label}>Địa chỉ Email (Dùng để đăng nhập)</label>
                        <input 
                            type="email" required
                            className={styles.input} 
                            placeholder="NguyenVanA@gmail.com"
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={styles.label}>Mật khẩu</label>
                            <input 
                                type="password" required
                                className={styles.input} 
                                placeholder="••••••••"
                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className={styles.label}>Xác nhận</label>
                            <input 
                                type="password" required
                                className={styles.input} 
                                placeholder="••••••••"
                                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className={styles.button}>
                        {loading ? "ĐANG XỬ LÝ..." : "ĐĂNG KÝ TÀI KHOẢN"}
                    </button>
                </form>

                <p className="mt-8 text-center text-slate-500 font-medium text-sm">
                    Đã có tài khoản?{' '}
                    <Link to="/login" className="text-blue-600 font-bold hover:underline">
                        Quay lại Đăng nhập
                    </Link>
                </p>
            </div>
        </div>
    );
}