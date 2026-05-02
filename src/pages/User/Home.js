import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart } from 'lucide-react';
import { getAllProducts, addToCart } from '../../services/api'; 
import { useAuth } from '../../context/AuthContext';

export default function Home() {
    const [search, setSearch] = useState("");
    const [products, setProducts] = useState([]);
    const { user } = useAuth(); 

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getAllProducts();
                // "Mở gói" dữ liệu Pageable từ Spring Boot (res.data.content)
                const data = Array.isArray(res) ? res : (res?.content || res?.products || []);
                setProducts(data);
            } catch (err) { console.error("Lỗi tải sản phẩm:", err); }
        };
        fetchData();
    }, []);

    const handleQuickAdd = async (product) => {
        if (user) {
            try {
                await addToCart(product.id, 1);
                // ĐÃ SỬA: .name -> .tenSanPham
                alert(`Đã thêm "${product.tenSanPham}" vào giỏ hàng tài khoản!`);
            } catch (err) {
                alert("Không thể thêm vào giỏ hàng hệ thống!");
            }
        } else {
            let localCart = JSON.parse(localStorage.getItem("guestCart") || "[]");
            const idx = localCart.findIndex(item => item.product.id === product.id);
            
            if (idx !== -1) {
                localCart[idx].quantity += 1;
            } else {
                localCart.push({ id: Date.now(), product: product, quantity: 1 });
            }
            
            localStorage.setItem("guestCart", JSON.stringify(localCart));
            // ĐÃ SỬA: .name -> .tenSanPham
            alert(`Đã thêm "${product.tenSanPham}" vào giỏ hàng!`);
        }
    };

    // ĐÃ SỬA: Logic lọc tìm kiếm theo tenSanPham
    const filtered = products.filter(p => 
        p.tenSanPham?.toLowerCase().includes(search.toLowerCase())
    );

    const getFullImageUrl = (product) => {
        if (!product.image) return "https://via.placeholder.com/300x200?text=No+Image";
        const brandMap = { 'apple': 'mac', 'asus': 'asus', 'hp': 'hp', 'msi': 'msi' };
        const folder = brandMap[product.brand?.toLowerCase()] || 'other';
        return `http://localhost:8080/img/${folder}/${product.image}`;
    };

    return (
        <div className="bg-slate-50 min-h-screen pb-20 p-10">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-12">
                    <h1 className="text-4xl font-black text-slate-800 italic uppercase">Khám phá Laptop</h1>
                    <div className="relative w-80">
                        <Search className="absolute left-4 top-3 text-slate-400" size={20} />
                        <input 
                            type="text" placeholder="Tìm máy tính..." 
                            className="w-full pl-12 pr-4 py-3 rounded-xl border-2 outline-none focus:border-blue-500"
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {filtered.map(product => (
                        <div key={product.id} className="bg-white rounded-3xl shadow-sm border overflow-hidden hover:shadow-2xl transition-all group">
                            <Link to={`/product/${product.id}`} className="block h-64 bg-slate-100 overflow-hidden">
                                <img 
                                    src={getFullImageUrl(product)} 
                                    // ĐÃ SỬA: alt text
                                    alt={product.tenSanPham} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" 
                                />
                            </Link>
                            <div className="p-6">
                                {/* ĐÃ SỬA: Tiêu đề sản phẩm hiển thị */}
                                <h2 className="text-xl font-bold mb-2 text-slate-800 h-14 overflow-hidden">
                                    {product.tenSanPham}
                                </h2>
                                
                                <div className="flex justify-between items-end mt-4">
                                    <div>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Giá niêm yết</p>
                                        <p className="text-2xl font-black text-blue-600">
                                            {Number(product.price).toLocaleString()} đ
                                        </p>
                                    </div>
                                    
                                    <button 
                                        onClick={() => handleQuickAdd(product)}
                                        className="bg-slate-900 text-white p-4 rounded-2xl hover:bg-blue-600 transition-all shadow-lg active:scale-90"
                                    >
                                        <ShoppingCart size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}