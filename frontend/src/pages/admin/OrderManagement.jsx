// frontend/src/pages/admin/OrderManagement.jsx

import React, { useState, useEffect } from 'react';
import axiosClient from "../../api/axiosClient"; 
import { toast } from 'react-toastify'; 
import { format } from 'date-fns'; 

// Danh sách trạng thái đơn hàng
const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

// --- Helper function để xác định class CSS cho trạng thái ---
const getStatusClass = (status) => {
    switch (status) {
        case 'Pending': return 'status-pending';
        case 'Processing': return 'status-processing';
        case 'Shipped': return 'status-shipped';
        case 'Delivered': return 'status-delivered';
        case 'Cancelled': return 'status-cancelled';
        default: return 'status-default';
    }
};

const OrderManagement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filterStatus, setFilterStatus] = useState('All');
    const [selectedOrder, setSelectedOrder] = useState(null);

    // --- Hàm tải dữ liệu Đơn hàng (Thực tế) ---
    const fetchOrders = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axiosClient.get('/admin/orders'); 
            setOrders(response.data);
        } catch (err) {
            setError('Không thể tải dữ liệu đơn hàng. Vui lòng kiểm tra API Admin.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    
    useEffect(() => {
        fetchOrders(); 
    }, []);

    // --- Xử lý Cập nhật Trạng thái ---
    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await axiosClient.put(`/admin/orders/${orderId}/status`, { status: newStatus });
            
            // Cập nhật trạng thái trong state
            setOrders(prevOrders => prevOrders.map(order => 
                order.id === orderId ? { ...order, status: newStatus } : order
            ));

            if (selectedOrder && selectedOrder.id === orderId) {
                 setSelectedOrder(prev => ({ ...prev, status: newStatus }));
            }
            toast.success(`Đơn hàng #${orderId} cập nhật trạng thái thành ${newStatus}.`, { theme: "colored" });

        } catch (err) {
            toast.error('Lỗi: Không thể cập nhật trạng thái đơn hàng.', { theme: "colored" });
        }
    };
    
    const filteredOrders = orders.filter(order => 
        filterStatus === 'All' || order.status === filterStatus
    );

    if (loading) return <div className="text-center py-20 text-2xl">Đang tải dữ liệu đơn hàng...</div>;
    if (error) return <div className="text-center py-20 text-xl text-red-600">{error}</div>;

    return (
        <div className="admin-page-wrapper">
            <h1 className="order-title">Quản lý Đơn hàng</h1>

            {/* Bộ lọc trạng thái */}
            <div className="order-filter-bar">
                <span className="filter-label">Lọc theo Trạng thái:</span>
                <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="status-select-input"
                >
                    <option value="All">Tất cả</option>
                    {ORDER_STATUSES.map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>
            
            {/* Bảng Danh sách Đơn hàng */}
            <div className="order-table-container">
                <table className="order-table">
                    <thead className="order-table-head">
                        <tr>
                            <th>ID</th>
                            <th>Khách hàng</th>
                            <th>Ngày đặt</th>
                            <th>Tổng tiền</th>
                            <th>Trạng thái</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="order-table-body">
                        {filteredOrders.length === 0 ? (
                             <tr><td colSpan="6" className="table-empty-row">Không tìm thấy đơn hàng nào.</td></tr>
                        ) : (
                            filteredOrders.map((order) => (
                                <tr key={order.id} className="order-table-row">
                                    <td className="order-id">#{order.id}</td>
                                    <td className="order-user">{order.user?.username || order.user?.email || 'Khách vãng lai'}</td>
                                    <td className="order-date">{format(new Date(order.createdAt), 'dd/MM/yyyy')}</td>
                                    {/* SỬA LỖI TOFIXED Ở ĐÂY */}
                                    <td className="order-total"> ${Number(order.total_amount).toFixed(2)}</td> 
                                    <td className="order-status-cell">
                                        <span className={`status-tag ${getStatusClass(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="order-actions-cell">
                                        <button 
                                            onClick={() => setSelectedOrder(order)} 
                                            className="action-link-view"
                                        >
                                            Xem Chi tiết
                                        </button>
                                        <select 
                                            value={order.status} 
                                            onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                            className="status-select-action"
                                        >
                                            {ORDER_STATUSES.map(status => (
                                                <option key={status} value={status}>{status}</option>
                                            ))}
                                        </select>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal Chi tiết Đơn hàng */}
            {selectedOrder && (
                <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} getStatusClass={getStatusClass} />
            )}
        </div>
    );
};

export default OrderManagement;


// ----------------------------------------------------------------------
// --- Component Phụ: Modal Chi tiết Đơn hàng ---
// ----------------------------------------------------------------------
const OrderDetailModal = ({ order, onClose, getStatusClass }) => {
    return (
        <div className="modal-backdrop">
            <div className="modal-content modal-content-large">
                <div className="modal-header">
                    <h2 className="modal-title">Chi tiết Đơn hàng #{order.id}</h2>
                    <button onClick={onClose} className="modal-close-btn">&times;</button>
                </div>

                {/* Thông tin chung */}
                <div className="modal-body-section">
                    <h3 className="modal-section-title">Thông tin Giao dịch</h3>
                    <p><strong>Ngày đặt:</strong> {format(new Date(order.createdAt), 'dd/MM/yyyy HH:mm')}</p>
                    <p><strong>Khách hàng:</strong> {order.user?.username || order.user?.email || 'Khách vãng lai'}</p>
                    <p><strong>Địa chỉ Giao hàng:</strong> {order.shipping_address}</p>
                    <p><strong>Phương thức TT:</strong> {order.payment_method}</p>
                    <p><strong>Trạng thái:</strong> <span className={`status-tag ${getStatusClass(order.status)}`} style={{marginLeft: '10px'}}>{order.status}</span></p>
                </div>

                {/* Danh sách Sản phẩm */}
                <div className="modal-body-section product-list-details">
                    <h3 className="modal-section-title">Các sản phẩm đã mua ({order.items ? order.items.length : 0})</h3>
                    <ul className="product-item-list">
                        {order.items && order.items.map(item => (
                            <li key={item.id} className="product-item-row">
                                <span className="item-name">{item.product?.name || `Product #${item.product_id}`}</span>
                                {/* SỬA LỖI TOFIXED Ở ĐÂY */}
                                <span className="item-details">{item.quantity} x ${Number(item.price_at_order).toFixed(2)}</span>
                                <span className="item-subtotal">${(Number(item.quantity) * Number(item.price_at_order)).toFixed(2)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                
                {/* Tổng tiền */}
                <div className="modal-total-footer">
                    <strong>Tổng cộng:</strong> 
                    {/* SỬA LỖI TOFIXED Ở ĐÂY */}
                    <span className="total-amount">${Number(order.total_amount).toFixed(2)}</span>
                </div>

                <div className="modal-footer-actions">
                    <button onClick={onClose} className="btn-secondary">Đóng</button>
                </div>
            </div>
        </div>
    );
};