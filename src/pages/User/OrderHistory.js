import React, { useState, useEffect } from 'react';
import { getOrders } from '../../services/api'; 
import { useAuth } from '../../context/AuthContext';

export default function OrderHistory() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                // Gọi API lấy danh sách đơn hàng đã được định nghĩa trong api.js
                const data = await getOrders();
                setOrders(data || []);
            } catch (err) {
                console.error("Lỗi lấy lịch sử đơn hàng:", err);
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchOrders();
    }, [user]);

    // Hàm hỗ trợ hiển thị màu sắc theo trạng thái đơn hàng
    const getStatusColor = (status) => {
        switch (status) {
            case 'Chờ đặt cọc 10%': return 'text-amber-500 bg-amber-50 border-amber-200';
            case 'Chờ xác nhận': return 'text-blue-500 bg-blue-50 border-blue-200';
            case 'Đang giao': return 'text-purple-500 bg-purple-50 border-purple-200';
            case 'Thành công': return 'text-green-500 bg-green-50 border-green-200';
            default: return 'text-slate-500 bg-slate-50 border-slate-200';
        }
    };

    if (loading) return <div className="text-center py-20 font-bold text-slate-400 animate-pulse">Đang tải lịch sử đơn hàng...</div>;

    return (
        <div className="max-w-6xl mx-auto my-12 p-6">
            <header className="mb-10 text-center">
                <h1 className="text-4xl font-black italic uppercase text-slate-800 tracking-tighter">
                    Lịch sử mua hàng
                </h1>
                <div className="h-1 w-20 bg-blue-600 mx-auto mt-2"></div>
            </header>

            {orders.length === 0 ? (
                <div className="text-center py-24 bg-slate-50 rounded-[40px] border-2 border-dashed border-slate-200">
                    <p className="text-slate-400 font-bold text-lg italic">Bạn chưa có đơn hàng nào trong danh sách.</p>
                </div>
            ) : (
                <div className="grid gap-8">
                    {orders.map((order) => (
                        <div key={order.id} className="bg-white rounded-[35px] shadow-xl border-2 border-slate-100 overflow-hidden hover:border-blue-500 transition-all duration-300">
                            {/* Header Đơn hàng */}
                            <div className="p-6 flex flex-wrap justify-between items-center bg-slate-50 border-b-2 border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-bold">
                                        #{order.id}
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Ngày đặt hàng</p>
                                        <p className="font-bold text-slate-700">{new Date(order.orderDate).toLocaleDateString('vi-VN')}</p>
                                    </div>
                                </div>
                                <div className={`px-5 py-2 rounded-full font-black text-[10px] uppercase border-2 ${getStatusColor(order.status)}`}>
                                    {order.status}
                                </div>
                            </div>

                            {/* Chi tiết số tiền */}
                            <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                                <div className="space-y-1">
                                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Tổng giá trị</p>
                                    <p className="text-2xl font-black text-slate-900">{order.totalPrice.toLocaleString()} đ</p>
                                </div>
                                <div className="space-y-1 border-l-0 md:border-l-2 border-slate-100 md:pl-8">
                                    <p className="text-amber-500 text-[10px] font-black uppercase tracking-widest">Tiền cọc 10%</p>
                                    <p className="text-2xl font-black text-amber-500">{order.depositAmount.toLocaleString()} đ</p>
                                </div>
                                <div className="space-y-1 border-l-0 md:border-l-2 border-slate-100 md:pl-8">
                                    <p className="text-blue-600 text-[10px] font-black uppercase tracking-widest">Thanh toán khi nhận</p>
                                    <p className="text-2xl font-black text-blue-600">{order.codAmount.toLocaleString()} đ</p>
                                </div>
                            </div>

                            {/* Footer Đơn hàng */}
                            <div className="px-8 py-4 bg-slate-900 text-white flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></div>
                                    <span className="text-[10px] font-black italic uppercase tracking-widest opacity-70">
                                        {order.paymentMethod}
                                    </span>
                                </div>
                                {order.status === 'Chờ đặt cọc 10%' && (
                                    <span className="text-[10px] font-black text-amber-400 italic">Vui lòng quét mã QR tại trang thanh toán để cọc đơn</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}