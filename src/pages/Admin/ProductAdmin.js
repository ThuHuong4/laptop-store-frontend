import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, X, Laptop, Save, Upload, Image as ImageIcon } from "lucide-react";
import api, { getAllProducts } from '../../services/api'; 

export default function ProductAdmin() {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    
    // Khởi tạo State: Đồng bộ tenSanPham và kho để khớp với Java và Dashboard
    const [currentProduct, setCurrentProduct] = useState({
        tenSanPham: '', brand: '', category: '', price: '', kho: '',
        cpu: '', ram: '', storage: '', image: '', description: ''
    });

    // Tải dữ liệu: Mở gói 'content' từ Pageable của Spring Boot
    const loadAll = () => getAllProducts().then(res => {
        const data = res.content || res.products || res || [];
        setProducts(data);
    });

    useEffect(() => { loadAll(); }, []);

    const openModal = (product = null) => {
        if (product) {
            setCurrentProduct(product);
            // Đường dẫn ảnh động theo cấu trúc thư mục của bạn
            setPreviewUrl(product.image ? `http://localhost:8080/img/${product.image}` : '');
        } else {
            setCurrentProduct({ 
                tenSanPham: '', brand: '', category: 'Laptop', price: '', kho: '', 
                cpu: '', ram: '', storage: '', image: '', description: '' 
            });
            setPreviewUrl('');
        }
        setSelectedFile(null);
        setShowModal(true);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        const formData = new FormData();
        
        if (selectedFile) {
            formData.append('file', selectedFile);
        }
        formData.append('product', JSON.stringify(currentProduct));

        try {
            if (currentProduct.id) {
                await api.put(`/products/${currentProduct.id}`, formData);
            } else {
                await api.post(`/products`, formData);
            }
            alert("Lưu dữ liệu thành công!");
            setShowModal(false);
            loadAll();
        } catch (err) {
            console.error("Chi tiết lỗi:", err.response?.data);
            alert("Lỗi hệ thống!");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn chắc chắn muốn xóa máy này chứ?")) {
            await api.delete(`/products/${id}`);
            loadAll();
        }
    };

    return (
        <div className="p-2">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-3xl font-black text-slate-800 uppercase italic">Quản lý Kho hàng</h1>
                <button onClick={() => openModal()} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                    <Plus size={20} /> THÊM MÁY MỚI
                </button>
            </div>

            <div className="bg-white rounded-[32px] shadow-xl border overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-900 text-white italic">
                        <tr>
                            <th className="p-6 text-xs uppercase tracking-widest">Sản phẩm</th>
                            <th className="p-6 text-xs uppercase tracking-widest text-center">Giá bán</th>
                            <th className="p-6 text-xs uppercase tracking-widest text-center">Kho</th>
                            <th className="p-6 text-xs uppercase tracking-widest text-center">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {products.map(p => (
                            <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-6 font-bold text-slate-700">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden border">
                                            {p.image ? (
                                                <img src={`http://localhost:8080/img/${p.image}`} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <Laptop size={18} className="text-blue-400"/>
                                            )}
                                        </div>
                                        {p.tenSanPham}
                                    </div>
                                </td>
                                <td className="p-6 font-black text-blue-600 text-center">{p.price?.toLocaleString()} đ</td>
                                <td className="p-6 font-bold text-center text-lg">{p.kho}</td>
                                <td className="p-6">
                                    <div className="flex justify-center gap-2">
                                        <button onClick={() => openModal(p)} className="p-3 text-amber-500 hover:bg-amber-50 rounded-xl"><Edit size={18}/></button>
                                        <button onClick={() => handleDelete(p.id)} className="p-3 text-red-500 hover:bg-red-50 rounded-xl"><Trash2 size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-6 z-50">
                    <div className="bg-white rounded-[40px] p-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-black uppercase italic text-slate-800">{currentProduct.id ? 'Cập nhật máy' : 'Thêm máy mới'}</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-red-50 rounded-full text-red-500 transition-colors"><X size={30}/></button>
                        </div>
                        
                        <form onSubmit={handleSave} className="grid grid-cols-2 gap-6">
                            <div className="col-span-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block italic">Tên Laptop</label>
                                <input 
                                    value={currentProduct.tenSanPham} 
                                    onChange={e => setCurrentProduct({...currentProduct, tenSanPham: e.target.value})} 
                                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold transition-all" 
                                    required 
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block italic">Hãng sản xuất</label>
                                <select 
                                    value={currentProduct.brand} 
                                    onChange={e => setCurrentProduct({...currentProduct, brand: e.target.value})} 
                                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold"
                                    required
                                >
                                    <option value="">Chọn hãng</option>
                                    <option value="Asus">Asus</option>
                                    <option value="HP">HP</option>
                                    <option value="Apple">Apple</option>
                                    <option value="MSI">MSI</option>
                                </select>
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block italic">Danh mục</label>
                                <input value={currentProduct.category} onChange={e => setCurrentProduct({...currentProduct, category: e.target.value})} className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold" placeholder="VD: Gaming, Văn phòng..." required />
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block italic">Giá bán</label>
                                <input 
                                    type="number" 
                                    min="0" // Khóa nút mũi tên không cho xuống âm
                                    value={currentProduct.price} 
                                    onChange={e => {
                                        const val = parseFloat(e.target.value);
                                        setCurrentProduct({...currentProduct, price: val < 0 ? 0 : val}); // Khóa gõ phím số âm
                                    }} 
                                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold text-blue-600" 
                                    required 
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block italic">Số lượng tồn kho</label>
                                <input 
                                    type="number" 
                                    min="0" // Khóa nút mũi tên không cho xuống âm
                                    value={currentProduct.kho} 
                                    onChange={e => {
                                        const val = parseInt(e.target.value);
                                        setCurrentProduct({...currentProduct, kho: val < 0 ? 0 : val}); // Khóa gõ phím số âm
                                    }} 
                                    className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold" 
                                    required 
                                />
                            </div>

                            <div className="col-span-2 border-t pt-4 mt-2">
                                <p className="text-[10px] font-black uppercase text-blue-600 mb-4 italic tracking-widest">Cấu hình kỹ thuật</p>
                                <div className="grid grid-cols-3 gap-4">
                                    <input placeholder="CPU" value={currentProduct.cpu} onChange={e => setCurrentProduct({...currentProduct, cpu: e.target.value})} className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold" />
                                    <input placeholder="RAM" value={currentProduct.ram} onChange={e => setCurrentProduct({...currentProduct, ram: e.target.value})} className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold" />
                                    <input placeholder="SSD" value={currentProduct.storage} onChange={e => setCurrentProduct({...currentProduct, storage: e.target.value})} className="p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold" />
                                </div>
                            </div>

                            <div className="col-span-2">
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block italic">Mô tả sản phẩm</label>
                                <textarea value={currentProduct.description} onChange={e => setCurrentProduct({...currentProduct, description: e.target.value})} className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-blue-500 font-bold h-32" />
                            </div>

                            <div className="col-span-2 border-2 border-dashed border-slate-200 rounded-[32px] p-8 hover:bg-slate-50 transition-all group">
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-4 block italic">Hình ảnh</label>
                                <div className="flex items-center gap-8">
                                    <div className="relative w-32 h-32 bg-white rounded-3xl border-4 border-white shadow-lg overflow-hidden flex items-center justify-center flex-shrink-0">
                                        {previewUrl ? (
                                            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <ImageIcon className="text-slate-200" size={40} />
                                        )}
                                        <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <p className="font-black text-slate-700 text-xs italic">{selectedFile ? selectedFile.name : "Chưa chọn file"}</p>
                                        <button type="button" className="text-xs font-black text-blue-600 uppercase hover:underline text-left mt-2" onClick={() => document.querySelector('input[type="file"]').click()}>Thay đổi hình ảnh</button>
                                    </div>
                                </div>
                            </div>

                            <div className="col-span-2 text-right mt-6">
                                <button type="submit" className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all flex items-center gap-3 ml-auto shadow-2xl">
                                    <Save size={20}/> LƯU DỮ LIỆU
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}