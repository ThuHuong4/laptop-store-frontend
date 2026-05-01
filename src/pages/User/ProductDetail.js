import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    ShoppingCart, 
    ChevronLeft, 
    Cpu, 
    Zap, 
    HardDrive, 
    Monitor, 
    ShieldCheck, 
    Truck,
    Plus,
    Minus 
} from 'lucide-react';
import { getProductById, addToCart } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const styles = {
    layout: "bg-slate-50 min-h-screen pb-20 pt-10",
    container: "max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16",
    imageBox: "bg-white rounded-[40px] border-2 border-slate-100 p-10 shadow-sm flex items-center justify-center sticky top-28 h-fit",
    brandTag: "text-blue-600 font-black uppercase tracking-[0.2em] text-sm mb-2 block",
    title: "text-5xl font-black text-slate-800 uppercase leading-[1.1] mb-6",
    price: "text-4xl font-black text-blue-600 mb-10 flex items-baseline gap-2",
    specGrid: "grid grid-cols-2 gap-4 mb-10",
    specItem: "bg-white p-5 rounded-3xl border border-slate-100 shadow-sm hover:border-blue-200 transition-colors",
    specLabel: "text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1 block",
    specValue: "font-black text-slate-700 flex items-center gap-2",
    descTitle: "text-lg font-black text-slate-800 mb-3 uppercase italic border-l-4 border-blue-600 pl-4",
    descText: "text-slate-500 leading-relaxed font-medium italic mb-10",
    btnCart: "w-full bg-blue-600 text-white py-6 rounded-3xl font-black text-xl hover:bg-slate-900 transition-all shadow-2xl shadow-blue-200 flex justify-center items-center gap-4 transform active:scale-95",
    qtyLabel: "text-[11px] font-black uppercase text-slate-400 tracking-widest mb-2 block",
    qtyBox: "flex items-center border-2 border-slate-200 rounded-2xl overflow-hidden bg-white mb-8 w-fit",
    qtyBtn: "p-3 hover:bg-slate-100 transition-colors text-slate-600 active:bg-slate-200",
    qtyInput: "w-16 text-center font-black text-xl bg-transparent outline-none text-slate-800",
    stockStatus: "inline-block mb-6 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-wider"
};

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        setLoading(true);
        getProductById(id)
            .then(data => {
                setProduct(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Lỗi:", err);
                setLoading(false);
            });
    }, [id]);

    // LOGIC: Lấy tồn kho thực tế của từng sản phẩm từ DB
    const handleInputChange = (e) => {
        const value = parseInt(e.target.value);
        const maxInStock = product?.quantity || 0; 

        if (isNaN(value) || value < 1) {
            setQuantity(1);
        } else if (value > maxInStock) {
            alert(`Sản phẩm này hiện chỉ còn ${maxInStock} máy trong kho!`);
            setQuantity(maxInStock);
        } else {
            setQuantity(value);
        }
    };

    const adjustQty = (val) => {
        const maxInStock = product?.quantity || 0;
        const nextQty = quantity + val;
        
        if (nextQty >= 1 && nextQty <= maxInStock) {
            setQuantity(nextQty);
        } else if (nextQty > maxInStock) {
            alert(`Không thể chọn quá số lượng tồn kho (${maxInStock} máy).`);
        }
    };

    const getFullImageUrl = (item) => {
        if (!item.image) return "https://via.placeholder.com/600x400";
        const brandFolders = { 'apple': 'mac', 'asus': 'asus', 'hp': 'hp', 'msi': 'msi' };
        const folder = brandFolders[item.brand?.toLowerCase()] || 'other';
        return `http://localhost:8080/img/${folder}/${item.image}`;
    };

    const handleAddToCart = async () => {
        if (!product) return;
        if (user) {
            try {
                await addToCart(product.id, quantity);
                alert(`Đã thêm ${quantity} sản phẩm vào giỏ hàng!`);
                navigate('/cart');
            } catch (err) {
                alert("Số lượng yêu cầu vượt quá tồn kho khả dụng!");
            }
        } else {
            let localCart = JSON.parse(localStorage.getItem("guestCart") || "[]");
            const existingIndex = localCart.findIndex(item => item.product.id === product.id);
            if (existingIndex !== -1) {
                localCart[existingIndex].quantity += quantity;
            } else {
                localCart.push({ id: Date.now(), product: product, quantity: quantity });
            }
            localStorage.setItem("guestCart", JSON.stringify(localCart));
            alert("Đã thêm vào giỏ hàng tạm!");
            navigate('/cart');
        }
    };

    if (loading) return <div className="text-center py-40 font-black text-slate-300">ĐANG TẢI...</div>;
    if (!product) return <div className="text-center py-40 font-black text-red-400">KHÔNG TÌM THẤY!</div>;

    return (
        <div className={styles.layout}>
            <div className="max-w-6xl mx-auto px-6 mb-8">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 font-black hover:text-blue-600 transition-colors uppercase text-sm">
                    <ChevronLeft size={18} /> Quay lại cửa hàng
                </button>
            </div>

            <div className={styles.container}>
                <div className={styles.imageBox}>
                    <img src={getFullImageUrl(product)} alt="" className="w-full h-auto object-contain max-h-[450px]" />
                </div>

                <div className="py-4">
                    <span className={styles.brandTag}>{product.brand}</span>
                    <h1 className={styles.title}>{product.name}</h1>
                    
                    <div className={styles.stockStatus}>
                        Sẵn có: {product.quantity} máy trong kho
                    </div>

                    <div className={styles.price}>
                        {Number(product.price).toLocaleString()} 
                        <span className="text-xl font-medium italic text-slate-400">VNĐ</span>
                    </div>

                    <div className={styles.specGrid}>
                        <div className={styles.specItem}><span className={styles.specLabel}>Vi xử lý</span><div className={styles.specValue}><Cpu size={18} /> {product.cpu}</div></div>
                        <div className={styles.specItem}><span className={styles.specLabel}>RAM</span><div className={styles.specValue}><Zap size={18} /> {product.ram}</div></div>
                        <div className={styles.specItem}><span className={styles.specLabel}>SSD</span><div className={styles.specValue}><HardDrive size={18} /> {product.storage}</div></div>
                        <div className={styles.specItem}><span className={styles.specLabel}>Loại</span><div className={styles.specValue}><Monitor size={18} /> {product.category}</div></div>
                    </div>

                    <div className="qty-selection">
                        <span className={styles.qtyLabel}>Chọn số lượng</span>
                        <div className={styles.qtyBox}>
                            <button onClick={() => adjustQty(-1)} className={styles.qtyBtn}><Minus size={20} /></button>
                            <input type="number" value={quantity} onChange={handleInputChange} className={styles.qtyInput} />
                            <button onClick={() => adjustQty(1)} className={styles.qtyBtn}><Plus size={20} /></button>
                        </div>
                    </div>

                    <button onClick={handleAddToCart} className={styles.btnCart}>
                        <ShoppingCart size={24} /> THÊM VÀO GIỎ HÀNG
                    </button>
                </div>
            </div>
        </div>
    );
}