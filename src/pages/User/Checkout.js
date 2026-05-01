import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createOrder, getCart } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Checkout() {
    const { user } = useAuth(); 
    const navigate = useNavigate();
    
    const [cartItems, setCartItems] = useState([]);
    const [info, setInfo] = useState({ 
        phone: '', 
        address: '', 
        paymentMethod: 'Thanh toán khi nhận hàng (COD)' 
    });

    useEffect(() => {
        // Nếu chưa đăng nhập, đá về trang login ngay
        if (!user) {
            navigate("/login");
            return;
        }

        const fetchCart = async () => {
            try {
                const data = await getCart();
                setCartItems(data || []);
            } catch (err) {
                console.error("Lỗi lấy giỏ hàng:", err);
            }
        };
        fetchCart();
    }, [user, navigate]);

    const totalPrice = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
    
    // LOGIC MỚI: Ngưỡng 10 triệu
    const COD_THRESHOLD = 10000000;

    // Tính toán số tiền cần cọc để hiển thị QR
    const getDepositAmount = () => {
        if (info.paymentMethod === 'Chuyển khoản Ngân hàng / MoMo') {
            return totalPrice; // Trả full 100%
        }
        // Nếu là COD và > 10 triệu thì cọc 10%, còn lại miễn cọc
        return totalPrice > COD_THRESHOLD ? totalPrice * 0.1 : 0;
    };

    const deposit = getDepositAmount();

    const onSubmit = async (e) => {
        e.preventDefault();
        try {
            // Chỉ gọi duy nhất 1 API cho Member
            await createOrder(info);
            alert("Đặt hàng thành công!");
            navigate("/history");
        } catch (err) {
            alert(err.response?.data?.message || "Lỗi đặt hàng!");
        }
    };

    return (
        <div className="max-w-5xl mx-auto my-12 p-8 grid grid-cols-1 md:grid-cols-2 gap-10 bg-white rounded-[40px] shadow-2xl border">
            {/* CỘT TRÁI: THÔNG TIN GIAO HÀNG */}
            <div className="space-y-6">
                <h1 className="text-3xl font-black italic border-b-4 border-blue-600 pb-2 uppercase text-slate-800">Thanh toán</h1>
                <form id="checkout-form" onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="font-bold text-slate-600 ml-2">Số điện thoại</label>
                        <input required placeholder="Nhập SĐT nhận hàng" 
                            className="w-full p-4 border-2 rounded-2xl bg-slate-50 outline-none focus:border-blue-500 font-bold" 
                            onChange={e => setInfo({...info, phone: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                        <label className="font-bold text-slate-600 ml-2">Địa chỉ chi tiết</label>
                        <textarea required placeholder="Số nhà, tên đường..." 
                            className="w-full p-4 border-2 rounded-2xl bg-slate-50 h-32 outline-none focus:border-blue-500 font-bold" 
                            onChange={e => setInfo({...info, address: e.target.value})}></textarea>
                    </div>

                    <div className="pt-4 space-y-4">
                        <h2 className="font-black italic uppercase text-slate-800">Phương thức thanh toán</h2>
                        <div className="grid grid-cols-1 gap-3">
                            <label className="p-4 border-2 rounded-2xl flex items-center gap-3 cursor-pointer">
                                <input type="radio" name="pay" checked={info.paymentMethod === 'Thanh toán khi nhận hàng (COD)'}
                                    onChange={() => setInfo({...info, paymentMethod: 'Thanh toán khi nhận hàng (COD)'})} />
                                <span className="font-bold">Thanh toán khi nhận hàng (COD)</span>
                            </label>

                            <label className="p-4 border-2 rounded-2xl flex items-center gap-3 cursor-pointer">
                                <input type="radio" name="pay" checked={info.paymentMethod === 'Chuyển khoản Ngân hàng / MoMo'}
                                    onChange={() => setInfo({...info, paymentMethod: 'Chuyển khoản Ngân hàng / MoMo'})} />
                                <span className="font-bold">Chuyển khoản / MoMo (Trả trước 100%)</span>
                            </label>
                        </div>
                    </div>
                </form>
            </div>

            {/* CỘT PHẢI: TỔNG KẾT & CỌC */}
            <div className="bg-slate-900 rounded-[35px] p-8 text-white flex flex-col justify-between">
                <div>
                    <h2 className="text-xl font-black italic uppercase text-blue-400 mb-6 text-center">Tóm tắt đơn hàng</h2>
                    <div className="space-y-4 border-b border-slate-700 pb-6">
                        <div className="flex justify-between font-bold">
                            <span className="text-slate-400">Tổng giá trị:</span>
                            <span className="text-2xl">{totalPrice.toLocaleString()} đ</span>
                        </div>
                        
                        <div className="flex justify-between font-bold text-amber-400 bg-amber-400/10 p-5 rounded-2xl border border-amber-400/20">
                            <span className="text-sm uppercase tracking-wider">Tiền cần cọc trước:</span>
                            <span className="text-2xl font-black">{deposit.toLocaleString()} đ</span>
                        </div>
                    </div>

                    {/* QR CODE CỌC */}
                    {deposit > 0 && (
                        <div className="mt-6 text-center animate-in zoom-in duration-300">
                            <div className="bg-white p-4 rounded-3xl inline-block shadow-xl">
                                <img 
                                    src={`https://img.vietqr.io/image/vcb-123456789-compact.png?amount=${deposit}&addInfo=Coc_Don_Hang_${info.phone}`} 
                                    alt="QR Thanh toán"
                                    className="w-40 h-40"
                                />
                            </div>
                            <p className="mt-3 text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                                {info.paymentMethod.includes("COD") ? "Cọc 10% để xác nhận đơn" : "Quét mã để trả toàn bộ"}
                            </p>
                        </div>
                    )}
                </div>

                <div className="mt-8 space-y-4">
                    <div className="text-xs text-slate-400 italic text-center leading-relaxed">
                        {totalPrice > COD_THRESHOLD && info.paymentMethod.includes("COD") 
                            ? "* Đơn hàng trên 10 triệu yêu cầu cọc 10% giá trị."
                            : "* Đơn hàng dưới 10 triệu được miễn phí đặt cọc."}
                    </div>
                    <button form="checkout-form" type="submit" 
                        className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-xl hover:bg-white hover:text-slate-900 transition-all shadow-lg">
                        XÁC NHẬN ĐẶT HÀNG
                    </button>
                </div>
            </div>
        </div>
    );
}