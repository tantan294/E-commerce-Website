// frontend/src/pages/Checkout.jsx (Sử dụng CSS Thuần)

import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify'; // Import toast

const Checkout = () => {
    const { cartItems, getTotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: user?.username || '',
        email: user?.email || '',
        phone: '',
        address: '',
        paymentMethod: 'COD'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const totalAmount = getTotal();

    if (cartItems.length === 0) {
        return <div className="cart-empty-message">Giỏ hàng trống. Vui lòng quay lại mua sắm.</div>;
    }
    
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const orderData = {
                orderItems: cartItems,
                // Gộp địa chỉ và SĐT thành 1 trường cho Backend
                shippingAddress: `${formData.address} | Phone: ${formData.phone}`, 
                paymentMethod: formData.paymentMethod,
                totalAmount: totalAmount
            };

            await axiosClient.post('/orders', orderData);

            clearCart(); 
            toast.success('Đặt hàng thành công! Cảm ơn quý khách.', { theme: "colored" });
            navigate('/orders'); // Chuyển hướng đến trang lịch sử đơn hàng

        } catch (err) {
            const message = err.response?.data?.message || 'Có lỗi xảy ra trong quá trình đặt hàng.';
            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    // Class CSS thuần túy
    const inputClass = "shipping-input";
    const disabledTextClass = "text-gray-400"; // Tạm dùng màu xám

    return (
        <div className="container checkout-page-wrapper">
            <h1 className="checkout-title">Thanh toán & Đặt hàng</h1>
            
            <form onSubmit={handleSubmit} className="checkout-form-layout">
                
                {/* Cột 1: Thông tin giao hàng */}
                <div className="shipping-info-col">
                    <h2 className="section-subtitle">Thông tin Giao hàng</h2>
                    
                    <div className="form-group">
                        <label className="form-label">Tên người nhận</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} required className={inputClass} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputClass} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Số điện thoại</label>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required className={inputClass} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Địa chỉ chi tiết</label>
                        <textarea name="address" value={formData.address} onChange={handleChange} required className={`${inputClass} textarea-large`} rows="3" />
                    </div>

                    <h2 className="section-subtitle payment-subtitle">Phương thức Thanh toán</h2>
                    <div className="payment-options">
                        <label className="radio-label">
                            <input 
                                type="radio" 
                                name="paymentMethod" 
                                value="COD" 
                                checked={formData.paymentMethod === 'COD'}
                                onChange={handleChange}
                                className="radio-input"
                            />
                            Thanh toán khi nhận hàng (COD)
                        </label>
                        <label className={`radio-label ${disabledTextClass}`}>
                            <input 
                                type="radio" 
                                name="paymentMethod" 
                                value="Card" 
                                checked={formData.paymentMethod === 'Card'}
                                onChange={handleChange}
                                disabled
                                className="radio-input"
                            />
                            Thẻ Tín dụng / Thanh toán trực tuyến (Giả lập)
                        </label>
                    </div>
                </div>

                {/* Cột 2: Tóm tắt Đơn hàng */}
                <div className="checkout-summary-col">
                    <h2 className="summary-title">Đơn hàng của bạn</h2>
                    
                    <div className="summary-items-list">
                        {cartItems.map(item => (
                            <div key={item.id} className="summary-item-row">
                                <span className="item-name-qty">{item.name} x {item.quantity}</span>
                                <span className="item-price-summary">${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>

                    <div className="summary-total-row">
                        <span>Tổng cộng:</span>
                        <span className="total-amount">${totalAmount.toFixed(2)}</span>
                    </div>

                    {error && <p className="error-message">{error}</p>}
                    
                    <button 
                        type="submit" 
                        disabled={loading || cartItems.length === 0}
                        className="place-order-btn"
                    >
                        {loading ? 'Đang xử lý...' : `Đặt hàng (${totalAmount.toFixed(2)}$)`}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Checkout;