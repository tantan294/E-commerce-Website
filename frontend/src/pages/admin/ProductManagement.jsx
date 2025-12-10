// frontend/src/pages/admin/ProductManagement.jsx

import React, { useState, useEffect } from 'react';
import axiosClient from "../../api/axiosClient";
import { toast } from 'react-toastify';

// Tải lại dữ liệu sản phẩm sau khi CRUD
const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null); 
    
    // --- Lấy Dữ liệu Sản phẩm ---
    const fetchProducts = async () => {
        try {
            // API GET /products (Public)
            const response = await axiosClient.get('/products'); 
            setProducts(response.data);
            setLoading(false);
        } catch (err) {
            setError('Không thể tải dữ liệu sản phẩm. Vui lòng kiểm tra Backend/Token.');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // --- Xử lý Modal ---
    const handleOpenModal = (product = null) => {
        setEditingProduct(product); // Null nếu thêm mới
        setIsModalOpen(true);
    };
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    // --- Xử lý Xóa Sản phẩm (DELETE) ---
    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc chắn muốn xóa sản phẩm ID #" + id + "?")) return;
        
        try {
            // API DELETE /products/:id (Cần Token Admin)
            await axiosClient.delete(`/products/${id}`);
            toast.success('Sản phẩm đã xóa thành công!', { theme: "colored" });
            fetchProducts(); 
        } catch (err) {
            toast.error('Lỗi: Không thể xóa sản phẩm. Kiểm tra phân quyền.', { theme: "colored" });
        }
    };
    
    // --- Giao diện Tải và Lỗi ---
    if (loading) return <div className="text-center py-20 text-2xl">Đang tải dữ liệu...</div>;
    if (error) return <div className="text-center py-20 text-xl text-red-600">{error}</div>;


    return (
        <div className="admin-page-wrapper">
            <div className="admin-header">
                <h1 className="admin-title">Quản lý Sản phẩm</h1>
                <button 
                    onClick={() => handleOpenModal(null)}
                    className="admin-button-primary"
                >
                    + Thêm Sản phẩm Mới
                </button>
            </div>

            {/* Bảng Danh sách Sản phẩm */}
            <div className="admin-table-container">
                <table className="admin-table">
                    <thead className="admin-table-head">
                        <tr>
                            <th>ID</th>
                            <th>Tên Sản phẩm</th>
                            <th>Giá</th>
                            <th>Tồn kho</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="admin-table-body">
                        {products.length > 0 ? products.map((product) => (
                            <tr key={product.id}>
                                <td>{product.id}</td>
                                <td>{product.name}</td>
                                <td>${Number(product.price).toFixed(2)}</td>
                                <td>{product.stock}</td>
                                <td className="admin-actions-cell">
                                     <button 
                                        onClick={() => handleOpenModal(product)} 
                                        className="action-btn-edit" // Class CSS thuần
                                     >
                                         Sửa
                                         </button>
                                        <button 
                                           onClick={() => handleDelete(product.id)}
                                                 className="action-btn-delete" // Class CSS thuần
                                                       >
                                                              Xóa
                                                                     </button>
                                                    </td>
                            </tr>
                        )) : <tr><td colSpan="5" className="text-center py-4 text-gray-500">Chưa có sản phẩm nào.</td></tr>}
                    </tbody>
                </table>
            </div>

            {/* Component Modal Thêm/Sửa */}
            {isModalOpen && (
                <ProductFormModal 
                    product={editingProduct} 
                    onClose={handleCloseModal} 
                    onSave={fetchProducts} // Tải lại dữ liệu sau khi lưu
                />
            )}
        </div>
    );
};

export default ProductManagement;


// ----------------------------------------------------------------------
// --- 2. Component Modal Form (CREATE/UPDATE LOGIC) ---
// ----------------------------------------------------------------------
const ProductFormModal = ({ product, onClose, onSave }) => {
    const isEditing = !!product;
    const [formData, setFormData] = useState(product || { name: '', description: '', price: '', stock: '', image_url: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // Chuyển đổi các giá trị số (vì input type="text" có thể trả về string)
            const payload = {
                ...formData,
                price: Number(formData.price),
                stock: parseInt(formData.stock)
            };

            if (isEditing) {
                // UPDATE (PUT)
                await axiosClient.put(`/products/${product.id}`, payload);
                toast.success('Cập nhật sản phẩm thành công!', { theme: "colored" });
            } else {
                // CREATE (POST)
                await axiosClient.post('/products', payload);
                toast.success('Thêm sản phẩm mới thành công!', { theme: "colored" });
            }
            onSave(); 
            onClose(); 
        } catch (err) {
            toast.error('Lỗi khi lưu sản phẩm. Kiểm tra các trường dữ liệu.', { theme: "colored" });
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2 className="modal-title">{isEditing ? 'Sửa Sản phẩm' : 'Thêm Sản phẩm Mới'}</h2>
                <form onSubmit={handleSubmit} className="modal-form">
                    
                    {/* Tên Sản phẩm */}
                    <div className="form-group">
                        <label>Tên Sản phẩm</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required className="form-input" />
                    </div>
                    
                    {/* Mô tả */}
                    <div className="form-group">
                        <label>Mô tả</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} className="form-textarea" rows="3"></textarea>
                    </div>
                    
                    {/* Giá và Tồn kho */}
                    <div className="form-group form-group-grid">
                        <div className="form-group-half">
                            <label>Giá ($)</label>
                            <input type="number" name="price" value={formData.price} onChange={handleChange} required step="0.01" min="0" className="form-input" />
                        </div>
                        <div className="form-group-half">
                            <label>Tồn kho</label>
                            <input type="number" name="stock" value={formData.stock} onChange={handleChange} required min="0" className="form-input" />
                        </div>
                    </div>
                    
                    {/* URL Hình ảnh */}
                     <div className="form-group">
                        <label>URL Hình ảnh</label>
                        <input type="text" name="image_url" value={formData.image_url} onChange={handleChange} className="form-input" />
                    </div>

                    <div className="modal-actions">
                        <button type="button" onClick={onClose} className="btn-secondary">
                            Hủy
                        </button>
                        <button type="submit" disabled={isSubmitting} className="btn-primary">
                            {isSubmitting ? 'Đang lưu...' : isEditing ? 'Lưu Thay đổi' : 'Thêm Sản phẩm'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};