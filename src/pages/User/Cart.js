import React, { useState, useEffect } from 'react';
import { getCart, updateCartItem, removeFromCart } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const { user } = useAuth();
    const [isUpdating, setIsUpdating] = useState(false);
    const mergeCart = async () => {
    const guestCart = JSON.parse(localStorage.getItem("guestCart") || "[]");
    
    if (user && guestCart.length > 0) {
        try {
            // Duyệt qua từng món ở LocalStorage và gửi lên Server
            for (const item of guestCart) {
                await updateCartItem(item.product.id, item.quantity);
            }
            // Sau khi đẩy hết lên Server thì xóa giỏ hàng khách đi
            localStorage.removeItem("guestCart");
            console.log("Đã hợp nhất giỏ hàng thành công!");
        } catch (error) {
            console.error("Lỗi khi hợp nhất giỏ hàng:", error);
        }
    }
};

    const fetchCart = async () => {
        try {
            if (user) {
                const data = await getCart();
                setCartItems(data || []);
            } else {
                setCartItems(JSON.parse(localStorage.getItem("guestCart") || "[]"));
            }
        } catch (error) {
            console.error("Lỗi tải giỏ hàng:", error);
        }
    };

    useEffect(() => {
    const initCart = async () => {
        if (user) {
            await mergeCart(); // Đẩy hàng từ máy khách lên Server trước
        }
        await fetchCart(); // Sau đó mới load giỏ hàng cuối cùng
    };
    
    initCart();
}, [user]);

    const handleQty = async (productId, currentQty, change) => {
        if (isUpdating) return;

        const item = cartItems.find(i => i.product.id === productId);
        const maxStock = item?.product?.quantity || 0;
        const newQty = currentQty + change;

        if (newQty < 1) return;

        // LOGIC CHẶN THÔNG MINH:
        // Chỉ chặn nếu bấm TĂNG (+) mà vượt quá kho. 
        // Nếu bấm GIẢM (-), cho phép thực hiện để người dùng đưa số lượng về mức hợp lệ.
        if (change > 0 && newQty > maxStock) {
            alert(`Sản phẩm này chỉ còn ${maxStock} cái trong kho!`);
            return;
        }

        // Cập nhật UI lập tức (Optimistic Update)
        const updatedItems = cartItems.map(item => 
            item.product.id === productId ? { ...item, quantity: newQty } : item
        );
        setCartItems(updatedItems);

        if (user) {
            setIsUpdating(true);
            try {
                await updateCartItem(productId, newQty);
            } catch (error) {
                console.error("Lỗi cập nhật:", error);
                fetchCart(); // Rollback nếu server lỗi
            } finally {
                setIsUpdating(false);
            }
        } else {
            localStorage.setItem("guestCart", JSON.stringify(updatedItems));
        }
    };

    const handleRemove = async (productId) => {
        if (!window.confirm("Xóa sản phẩm này khỏi giỏ hàng?")) return;
        const filteredItems = cartItems.filter(item => item.product.id !== productId);
        setCartItems(filteredItems);

        if (user) {
            try {
                await removeFromCart(productId);
            } catch (error) {
                fetchCart();
            }
        } else {
            localStorage.setItem("guestCart", JSON.stringify(filteredItems));
        }
    };

    const totalPrice = Array.isArray(cartItems) 
        ? cartItems.reduce((acc, item) => acc + (item.product?.price * item.quantity), 0) 
        : 0;

    return (
        <div className="max-w-5xl mx-auto p-10 min-h-screen bg-slate-50">
            <div className="flex justify-between items-end mb-10">
                <h1 className="text-4xl font-black uppercase italic flex items-center gap-3 text-slate-800">
                    <ShoppingBag className="text-blue-600" size={40} /> Giỏ hàng
                </h1>
                <Link to="/" className="text-slate-400 font-bold flex items-center gap-2 hover:text-blue-600 transition-colors">
                    <ArrowLeft size={20} /> Tiếp tục mua sắm
                </Link>
            </div>
            
            {cartItems.length > 0 ? (
                <div className="bg-white p-8 rounded-[40px] shadow-2xl border border-white">
                    {cartItems.map(item => (
                        <div key={item.product?.id} className="flex justify-between items-center border-b border-slate-50 pb-8 mb-8 last:border-0 last:mb-0">
                            <div className="flex items-center gap-8">
                                <div className="w-28 h-28 bg-slate-100 rounded-3xl overflow-hidden p-4">
                                    <img 
                                        src={`http://localhost:8080/img/${item.product?.brand?.toLowerCase()}/${item.product?.image}`} 
                                        className="w-full h-full object-contain" 
                                        alt={item.product?.name} 
                                        onError={(e) => { e.target.src = "https://via.placeholder.com/150"; }}
                                    />
                                </div>
                                <div>
                                    <h3 className="font-black text-xl text-slate-800 mb-1">{item.product?.name}</h3>
                                    <p className="text-blue-600 font-black text-2xl">{item.product?.price?.toLocaleString()} đ</p>
                                    <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase">Kho còn: {item.product?.quantity}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-10">
                                <div className="flex items-center border-2 border-slate-100 rounded-2xl bg-slate-50 p-1">
                                    <button 
                                        onClick={() => handleQty(item.product?.id, item.quantity, -1)} 
                                        className="p-3 text-slate-600 disabled:opacity-30"
                                        disabled={isUpdating || item.quantity <= 1}
                                    >
                                        <Minus size={20}/>
                                    </button>
                                    <span className="px-6 font-black text-xl text-slate-800 w-16 text-center">{item.quantity}</span>
                                    <button 
                                        onClick={() => handleQty(item.product?.id, item.quantity, 1)} 
                                        className="p-3 text-slate-600 disabled:opacity-20"
                                        disabled={isUpdating || item.quantity >= item.product?.quantity}
                                    >
                                        <Plus size={20}/>
                                    </button>
                                </div>

                                <button onClick={() => handleRemove(item.product?.id)} className="p-4 text-red-300 hover:text-red-500 rounded-3xl transition-all">
                                    <Trash2 size={28}/>
                                </button>
                            </div>
                        </div>
                    ))}

                    <div className="flex justify-between items-center mt-12 p-10 bg-slate-900 text-white rounded-[40px] shadow-2xl shadow-blue-200">
                        <div>
                            <p className="text-slate-400 text-xs font-black uppercase mb-2">Tổng thanh toán</p>
                            <p className="text-4xl font-black text-blue-400">{totalPrice.toLocaleString()} đ</p>
                        </div>
                        <Link to="/checkout" className="bg-blue-600 hover:bg-blue-500 text-white px-14 py-6 rounded-3xl font-black text-xl transition-all">
                            THANH TOÁN NGAY
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="text-center py-40 bg-white rounded-[50px] border-4 border-dashed border-slate-100">
                    <p className="text-slate-400 text-2xl font-bold mb-10">Giỏ hàng đang trống</p>
                    <Link to="/" className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm">Quay lại mua sắm</Link>
                </div>
            )}
        </div>
    );
}