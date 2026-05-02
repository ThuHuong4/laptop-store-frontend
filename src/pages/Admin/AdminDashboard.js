import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Package, ClipboardList, LayoutDashboard, 
    TrendingUp, ShoppingCart, DollarSign, AlertCircle 
} from "lucide-react";
import ProductAdmin from './ProductAdmin';
import OrderAdmin from './OrderAdmin';
import { getAllProducts } from '../../services/api'; // Đảm bảo đã import service này

// --- PHÂN HỆ TỔNG QUAN (DASHBOARD OVERVIEW) ---
const DashboardOverview = ({ products }) => {
    // 1. Kiểm tra mảng và lọc theo trường 'kho' (thay vì quantity)
    const safeProducts = Array.isArray(products) ? products : [];
    const lowStockItems = safeProducts.filter(p => p.kho <= 5);

    // 2. Tính toán các chỉ số thống kê
    const stats = [
        { title: "Doanh thu hệ thống", value: "125.000.000đ", icon: <DollarSign className="text-emerald-500" />, detail: "+12% kỳ trước" },
        { title: "Đơn hàng chờ duyệt", value: "12", icon: <ShoppingCart className="text-blue-500" />, detail: "Cập nhật thời gian thực" },
        { title: "Tổng sản phẩm trong kho", value: safeProducts.length, icon: <Package className="text-orange-500" />, detail: "Dữ liệu kho thực tế" },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* THẺ THỐNG KÊ NGHIỆP VỤ */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">{stat.icon}</div>
                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md flex items-center gap-1">
                                <TrendingUp size={12} /> {stat.detail}
                            </span>
                        </div>
                        <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider">{stat.title}</p>
                        <h3 className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</h3>
                    </div>
                ))}
            </div>

            {/* BẢNG CẢNH BÁO TỒN KHO THẤP */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 max-w-4xl">
                <div className="flex items-center gap-2 mb-6 text-red-600">
                    <AlertCircle size={22} />
                    <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">Cảnh báo tồn kho thấp (Ngưỡng ≤ 05)</h3>
                </div>
                <div className="overflow-hidden rounded-xl border border-slate-100">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase">
                            <tr>
                                <th className="p-4">Tên sản phẩm thiết bị</th>
                                <th className="p-4 text-center">Số lượng tồn</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {lowStockItems.length > 0 ? (
                                lowStockItems.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                                        {/* SỬA TẠI ĐÂY: item.name -> item.tenSanPham */}
                                        <td className="p-4 font-medium text-slate-600">{item.tenSanPham}</td>
                                        <td className="p-4 text-center">
                                            <span className="text-red-600 font-black bg-red-50 px-3 py-1 rounded-full text-xs">
                                                {/* SỬA TẠI ĐÂY: item.quantity -> item.kho */}
                                                {item.kho < 10 ? `0${item.kho}` : item.kho} máy
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="2" className="p-10 text-center text-slate-400 italic">
                                        Hệ thống hiện không có sản phẩm nào ở mức tồn kho thấp.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

// --- GIAO DIỆN QUẢN TRỊ CHÍNH (MAIN LAYOUT) ---
export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [products, setProducts] = useState([]);

    // 3. Hàm gọi API tập trung (Xử lý mở gói Pageable content)
    const fetchAllProducts = () => {
        getAllProducts()
            .then(res => {
                // Spring Boot trả về Page<Product>, dữ liệu nằm trong content
                const data = res.content || res.products || res || [];
                setProducts(data);
            })
            .catch(err => {
                console.error("Lỗi đồng bộ dữ liệu Overview:", err);
                setProducts([]);
            });
    };

    useEffect(() => {
        fetchAllProducts();
    }, []);

    const navigation = [
        { id: 'dashboard', label: 'Tổng quan hệ thống', icon: <LayoutDashboard size={18} /> },
        { id: 'products', label: 'Quản lý kho hàng', icon: <Package size={18} /> },
        { id: 'orders', label: 'Xử lý đơn đặt hàng', icon: <ClipboardList size={18} /> },
    ];

    return (
        <div className="flex min-h-screen bg-slate-50 font-sans selection:bg-blue-100">
            {/* SIDEBAR ĐIỀU HƯỚNG */}
            <div className="w-64 bg-slate-900 text-white flex flex-col sticky top-0 h-screen shadow-2xl">
                <div className="p-8 border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
                            <Package size={22} className="text-white" />
                        </div>
                        <span className="text-xl font-black tracking-tight uppercase">Laptop Store</span>
                    </div>
                    <p className="text-slate-500 text-[9px] font-bold uppercase mt-3 tracking-[0.2em] text-center">Quản trị nội bộ</p>
                </div>
                
                <nav className="flex-1 p-4 space-y-2 mt-4">
                    {navigation.map((item) => (
                        <button 
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl text-sm font-bold transition-all ${
                                activeTab === item.id 
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' 
                                : 'hover:bg-slate-800 text-slate-400'
                            }`}
                        >
                            {item.icon} {item.label}
                        </button>
                    ))}
                </nav>

                <div className="p-8 border-t border-slate-800 text-center">
                    <p className="text-slate-600 text-[10px] font-bold tracking-widest uppercase">Version 2.0.26</p>
                </div>
            </div>

            {/* KHÔNG GIAN LÀM VIỆC CHÍNH */}
            <div className="flex-1 p-12 overflow-y-auto">
                <main className="animate-in slide-in-from-bottom-4 duration-700">
                    {activeTab === 'dashboard' && (
                        <DashboardOverview products={products} />
                    )}
                    
                    {activeTab === 'products' && (
                        <ProductAdmin 
                            products={products} 
                            refreshData={fetchAllProducts} 
                        />
                    )}
                    
                    {activeTab === 'orders' && (
                        <OrderAdmin />
                    )}
                </main>
            </div>
        </div>
    );
}