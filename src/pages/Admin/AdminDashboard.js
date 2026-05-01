import React, { useState } from 'react';
import { Package, ClipboardList, LogOut, LayoutDashboard, UserCheck } from "lucide-react";
import ProductAdmin from './ProductAdmin';
import OrderAdmin from './OrderAdmin';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('products');

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* SIDEBAR */}
            <div className="w-72 bg-slate-900 text-white flex flex-col sticky top-0 h-screen shadow-2xl">
                <div className="p-8">
                    <div className="flex items-center gap-3 text-blue-400 mb-2">
                        <LayoutDashboard size={28} />
                        <span className="text-2xl font-black tracking-tighter italic">ADMIN PANEL</span>
                    </div>
                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em]">Hệ thống quản lý</p>
                </div>
                
                <nav className="flex-1 px-4 space-y-2">
                    <button 
                        onClick={() => setActiveTab('products')}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all ${activeTab === 'products' ? 'bg-blue-600 shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800 text-slate-400'}`}
                    >
                        <Package size={20} /> Sản phẩm
                    </button>
                    
                    <button 
                        onClick={() => setActiveTab('orders')}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl font-bold transition-all ${activeTab === 'orders' ? 'bg-blue-600 shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800 text-slate-400'}`}
                    >
                        <ClipboardList size={20} /> Đơn hàng
                    </button>
                </nav>

                <div className="p-6 border-t border-slate-800">
                    <button 
                        onClick={() => window.location.href = '/'}
                        className="w-full flex items-center justify-center gap-3 p-4 bg-red-500/10 text-red-400 rounded-2xl font-bold hover:bg-red-500 hover:text-white transition-all"
                    >
                        <LogOut size={18} /> Quay về Shop
                    </button>
                </div>
            </div>

            {/* CONTENT AREA */}
            <div className="flex-1 p-12 overflow-y-auto">
                {activeTab === 'products' ? <ProductAdmin /> : <OrderAdmin />}
            </div>
        </div>
    );
}