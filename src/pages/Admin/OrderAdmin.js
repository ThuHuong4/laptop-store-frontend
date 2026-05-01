import React, { useState, useEffect } from 'react';
import { getAllOrdersAdmin, updateOrderStatus } from '../../services/api';
import { Truck, Package, CheckCircle, XCircle, Eye, X, ClipboardList } from "lucide-react";

export default function OrderAdmin() {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null); // Lưu đơn hàng đang xem chi tiết
    const [showModal, setShowModal] = useState(false);

    const loadAll = () => getAllOrdersAdmin().then(setOrders).catch(err => console.error("Lỗi 403 hoặc kết nối:", err));
    
    useEffect(() => { loadAll(); }, []);

    const handleStatus = async (id, status) => {
        try {
            await updateOrderStatus(id, status);
            alert("Đã cập nhật trạng thái đơn hàng!");
            loadAll();
        } catch (err) {
            alert("Không thể cập nhật. Kiểm tra lại quyền Admin!");
        }
    };

    const openDetail = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const getBadgeStyle = (status) => {
        if (status === "Chờ xử lý") return "bg-amber-50 text-amber-600 border-amber-200";
        if (status === "Đang giao") return "bg-blue-50 text-blue-600 border-blue-200";
        if (status === "Đã giao") return "bg-emerald-50 text-emerald-600 border-emerald-200";
        return "bg-red-50 text-red-600 border-red-200";
    };

    return (
        <div className="animate-in fade-in duration-500">
            <div className="mb-10">
                <h1 className="text-3xl font-black text-slate-800 uppercase italic flex items-center gap-3">
                    <ClipboardList className="text-blue-600" size={32} /> Quản lý đơn hàng
                </h1>
                <p className="text-slate-400 font-bold text-sm">Đang quản lý {orders.length} đơn hàng trên hệ thống</p>
            </div>

            <div className="bg-white rounded-[40px] shadow-2xl shadow-slate-200/50 border border-white overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-900 text-white">
                        <tr>
                            <th className="p-6 text-[10px] font-black uppercase tracking-widest italic">Mã đơn</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-widest italic">Người đặt</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-widest italic text-blue-400">Tổng thanh toán</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-widest italic">Trạng thái</th>
                            <th className="p-6 text-[10px] font-black uppercase tracking-widest italic text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {orders.map(o => (
                            <tr key={o.id} className="hover:bg-slate-50 transition-colors group">
                                <td className="p-6 font-black text-slate-400">#{o.id}</td>
                                <td className="p-6">
                                    <div className="font-bold text-slate-700">{o.user?.fullName || "Khách ẩn danh"}</div>
                                    <div className="text-[10px] text-slate-400">{o.phone || "Chưa có SĐT"}</div>
                                </td>
                                <td className="p-6 font-black text-blue-600 italic">
                                    {o.totalPrice?.toLocaleString()} đ
                                </td>
                                <td className="p-6">
                                    <span className={`px-4 py-2 rounded-full font-black text-[10px] uppercase border ${getBadgeStyle(o.status)}`}>
                                        {o.status}
                                    </span>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center justify-center gap-3">
                                        {/* Nút xem chi tiết máy khách mua */}
                                        <button 
                                            onClick={() => openDetail(o)}
                                            className="p-3 text-blue-500 hover:bg-blue-50 rounded-xl transition-all"
                                            title="Xem chi tiết máy mua"
                                        >
                                            <Eye size={20} />
                                        </button>

                                        <select 
                                            value={o.status} 
                                            onChange={e => handleStatus(o.id, e.target.value)}
                                            className="p-3 border-2 border-slate-100 rounded-xl outline-none bg-slate-50 font-bold text-xs focus:border-blue-400 transition-all cursor-pointer"
                                        >
                                            <option value="Chờ đặt cọc 10%">Chờ đặt cọc 10%</option>
                                            <option value="Đã cọc 10%"> Xác nhận cọc 10%</option>
                                            <option value="Chờ xử lý">Chờ xử lý</option>
                                            <option value="Đang giao">Đang giao</option>
                                            <option value="Đã giao">Đã giao</option>
                                            <option value="Hủy đơn">Hủy đơn</option>
                                        </select>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL XEM CHI TIẾT ĐƠN HÀNG */}
            {showModal && selectedOrder && (
                <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-6 z-50">
                    <div className="bg-white rounded-[40px] p-10 w-full max-w-3xl shadow-2xl relative border-8 border-slate-50">
                        <button onClick={() => setShowModal(false)} className="absolute top-8 right-8 p-3 hover:bg-red-50 hover:text-red-500 rounded-full transition-all text-slate-400">
                            <X size={32}/>
                        </button>

                        <h2 className="text-2xl font-black uppercase italic mb-8 flex items-center gap-3">
                            <Package className="text-blue-600" /> Chi tiết đơn #{selectedOrder.id}
                        </h2>

                        <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4 text-sm font-bold text-slate-500 mb-8 p-6 bg-slate-50 rounded-3xl">
                                <div>Khách hàng: <span className="text-slate-800">{selectedOrder.user?.fullName}</span></div>
                                <div>Số điện thoại: <span className="text-slate-800">{selectedOrder.phone}</span></div>
                                <div className="col-span-2">Địa chỉ: <span className="text-slate-800">{selectedOrder.address}</span></div>
                            </div>

                            <div className="max-h-60 overflow-y-auto pr-2">
                                {selectedOrder.items?.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center py-4 border-b border-slate-100 last:border-0">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400 italic">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <div className="font-black text-slate-800">{item.product?.name}</div>
                                                <div className="text-xs text-slate-400 font-bold uppercase">{item.product?.brand} x{item.quantity}</div>
                                            </div>
                                        </div>
                                        <div className="font-black text-blue-600">{(item.price * item.quantity).toLocaleString()} đ</div>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-6 border-t flex justify-between items-center">
                                <span className="text-slate-400 font-black uppercase italic text-sm">Tổng thanh toán</span>
                                <span className="text-3xl font-black text-blue-600">{selectedOrder.totalPrice?.toLocaleString()} đ</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}