// frontend/src/pages/Cart.jsx

import React from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx'; // <--- Đã thêm import
import { Link } from 'react-router-dom';

const Cart = () => {
    const { cartItems, updateQuantity, removeFromCart, getTotal, clearCart } = useCart();
    const { isAuthenticated } = useAuth(); // Sử dụng useAuth
    
    const handleQuantityChange = (id, newQuantity) => {
        // Đảm bảo số lượng là số nguyên dương
        const quantity = parseInt(newQuantity);
        if (quantity >= 0) {
            updateQuantity(id, quantity);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="cart-empty-message">
                <h1 className="cart-empty-title">Giỏ hàng của bạn đang trống</h1>
                <p className="cart-empty-subtitle">Hãy thêm sản phẩm yêu thích vào giỏ hàng!</p>
                <Link to="/" className="continue-shopping-btn">
                    Tiếp tục mua sắm
                </Link>
                {/* HIỂN THỊ LỊCH SỬ ĐƠN HÀNG KHI GIỎ HÀNG TRỐNG */}
                {isAuthenticated && (
                    <Link to="/orders" className="history-link-alt">Xem Lịch sử Đơn hàng của bạn</Link>
                )}
            </div>
        );
    }

    return (
        <div className="container cart-page-wrapper">
            <h1 className="cart-title">Giỏ hàng của bạn ({cartItems.length} sản phẩm)</h1>
            
            <div className="cart-layout">
                
                {/* Chi tiết Giỏ hàng */}
                <div className="cart-details-col">
                    <div className="cart-items-list">
                        {cartItems.map(item => (
                            <div key={item.id} className="cart-item-row">
                                <img 
                                    src={item.image_url || '/images/img_default_80.webp'} 
                                    alt={item.name} 
                                    className="item-image"
                                />
                                <div className="item-info">
                                    <Link to={`/products/${item.id}`} className="item-name-link">
                                        {item.name}
                                    </Link>
                                    <p className="item-price">Đơn giá: ${Number(item.price).toFixed(2)}</p>
                                </div>
                                
                                <div className="item-controls">
                                    <input 
                                        type="number" 
                                        min="1"
                                        value={item.quantity} 
                                        onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                                        className="quantity-input-cart"
                                    />
                                    <p className="item-subtotal-price">
                                        {/* Đảm bảo Number() được gọi */}
                                        ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                                    </p>
                                    <button 
                                        onClick={() => removeFromCart(item.id)}
                                        className="remove-btn"
                                    >
                                        Xóa
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tóm tắt Thanh toán */}
                <div className="cart-summary-col">
                    <h2 className="summary-title">Tóm Tắt Đơn Hàng</h2>
                    
                    <div className="summary-total-row">
                        <span>Tổng cộng:</span>
                        <span className="summary-total-amount">${getTotal().toFixed(2)}</span>
                    </div>

                    <Link to="/checkout" className="checkout-btn">
                        Tiến hành Thanh toán
                    </Link>
                    
                    {/* LINK LỊCH SỬ ĐƠN HÀNG (Chỉ hiện khi đã đăng nhập) */}
                    {isAuthenticated && (
                        <Link to="/orders" className="history-link-cart">
                            → Xem Lịch sử Đơn hàng
                        </Link>
                    )}
                    
                    <button 
                        onClick={clearCart}
                        className="clear-cart-btn"
                    >
                        Xóa toàn bộ giỏ hàng
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Cart;