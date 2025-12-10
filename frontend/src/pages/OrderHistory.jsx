// frontend/src/pages/OrderHistory.jsx

import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

// Danh sách trạng thái đơn hàng (sử dụng để xác định màu sắc)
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

const OrderHistory = () => {
    const { isAuthenticated } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // --- LOGIC FETCH LỊCH SỬ ĐƠN HÀNG ---
    const fetchOrders = async () => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }

        try {
            // Gọi API GET /api/orders/user (Cần JWT Token)
            const response = await axiosClient.get('/orders/user');
            setOrders(response.data);
        } catch (err) {
            setError('Không thể tải lịch sử đơn hàng. Vui lòng thử đăng nhập lại.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [isAuthenticated]);

    // --- LOGIC HỦY ĐƠN HÀNG ---
    const handleCancelOrder = async (orderId) => {
        if (!window.confirm(`Bạn có chắc chắn muốn hủy đơn hàng #${orderId} không?`)) {
            return;
        }

        try {
            // Gọi API DELETE /api/orders/:id
            await axiosClient.delete(`/orders/${orderId}`);
            
            // Cập nhật trạng thái hiển thị trong state
            setOrders(prevOrders => prevOrders.map(order => 
                order.id === orderId ? { ...order, status: 'Cancelled' } : order
            ));
            toast.success(`Đơn hàng #${orderId} đã được hủy thành công!`, { theme: "colored" });

        } catch (err) {
            const message = err.response?.data?.message || "Không thể hủy đơn hàng do đã chuyển trạng thái.";
            toast.error(message, { theme: "colored" });
        }
    };

    if (!isAuthenticated) {
        return <div className="text-center py-20 text-xl">Vui lòng đăng nhập để xem lịch sử đơn hàng.</div>;
    }

    if (loading) return <div className="text-center py-20 text-2xl">Đang tải lịch sử đơn hàng...</div>;
    if (error) return <div className="text-center py-20 text-xl text-red-600">{error}</div>;

    return (
        <div className="container order-history-wrapper">
            <h1 className="history-title">Lịch sử Đơn hàng</h1>
            
            {orders.length === 0 ? (
                <div className="history-empty-message">
                    <p>Bạn chưa có đơn hàng nào.</p>
                    <Link to="/" className="continue-shopping-btn mt-4">Tiếp tục mua sắm</Link>
                </div>
            ) : (
                <div className="order-list">
                    {orders.map(order => (
                        <div key={order.id} className="order-card-user">
                            <div className="order-header-summary">
                                <p><strong>Mã ĐH:</strong> #{order.id}</p>
                                <p><strong>Ngày đặt:</strong> {format(new Date(order.createdAt), 'dd/MM/yyyy')}</p>
                                <p><strong>Tổng tiền:</strong> <span className="total-amount">${Number(order.total_amount).toFixed(2)}</span></p>
                                <span className={`status-tag ${getStatusClass(order.status)}`}>{order.status}</span>
                            </div>
                            
                            <div className="order-items-summary">
                                <h3>Chi tiết sản phẩm:</h3>
                                <ul className="items-list-user">
                                    {order.items && order.items.map(item => (
                                        <li key={item.id}>
                                            {item.quantity}x {item.product ? item.product.name : 'Sản phẩm đã bị xóa'} (Giá mua: ${Number(item.price_at_order).toFixed(2)})
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            
                            {/* --- NÚT HÀNH ĐỘNG HỦY (Chỉ khi Pending) --- */}
                            {order.status === 'Pending' && (
                                <div className="cancel-action-wrapper">
                                    <button 
                                        onClick={() => handleCancelOrder(order.id)}
                                        className="cancel-order-btn"
                                    >
                                        Hủy Đơn hàng
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;