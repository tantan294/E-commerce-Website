// frontend/src/context/CartContext.jsx

import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext.jsx'; // Đã import useAuth

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

// --- HELPER FUNCTIONS (Sử dụng Khóa Riêng) ---
const getStorageKey = (userId) => {
    // Trả về khóa riêng biệt: 'cart_123' hoặc 'cart_guest'
    return userId ? `cart_${userId}` : 'cart_guest'; 
};

// Hàm helper để lấy giỏ hàng từ Local Storage
const getCartFromLocalStorage = (userId) => {
    try {
        const key = getStorageKey(userId);
        const cart = localStorage.getItem(key);
        return cart ? JSON.parse(cart) : [];
    } catch (e) {
        console.error("Lỗi khi đọc giỏ hàng từ Local Storage:", e);
        return [];
    }
};

// Hàm helper để lưu giỏ hàng vào Local Storage
const saveCartToLocalStorage = (userId, cart) => {
    const key = getStorageKey(userId);
    localStorage.setItem(key, JSON.stringify(cart));
};

// --- COMPONENT PROVIDER ---
export const CartProvider = ({ children }) => {
    const { user, isAuthenticated } = useAuth(); // Lấy thông tin user
    
    // State giỏ hàng: Khởi tạo rỗng, sẽ được tải trong useEffect
    const [cartItems, setCartItems] = useState([]);
    const [isLoaded, setIsLoaded] = useState(false); 

    // --- LOGIC TẢI GIỎ HÀNG RIÊNG KHI USER THAY ĐỔI/ĐĂNG NHẬP ---
    useEffect(() => {
        const currentUserId = user?.id;
        const savedCart = getCartFromLocalStorage(currentUserId);
        
        // Tải giỏ hàng từ khóa riêng của user hoặc khóa guest
        setCartItems(savedCart);
        setIsLoaded(true);
        
        // Logic đồng bộ (Tùy chọn: nếu cần merge giỏ hàng guest vào user khi đăng nhập)
        if (user && !savedCart.length) {
            const guestCart = getCartFromLocalStorage(null);
            if (guestCart.length > 0) {
                setCartItems(guestCart);
                localStorage.removeItem(getStorageKey(null)); // Xóa giỏ hàng guest cũ
            }
        }
    }, [user]); // Chạy lại khi đối tượng user (đăng nhập/đăng xuất) thay đổi

    // --- LOGIC LƯU GIỎ HÀNG VÀO LOCAL STORAGE (SỬ DỤNG KHÓA RIÊNG) ---
    useEffect(() => {
        if (!isLoaded) return;
        
        const currentUserId = user?.id;
        saveCartToLocalStorage(currentUserId, cartItems);
    }, [cartItems, user, isLoaded]);

    // Thêm sản phẩm vào giỏ hàng
    const addToCart = (product, quantity = 1) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === product.id);

            if (existingItem) {
                const newItems = prevItems.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
                return newItems;
            } else {
                const newItems = [...prevItems, { ...product, quantity }];
                toast.success(`Đã thêm ${product.name} vào giỏ hàng!`, { theme: "colored", autoClose: 1500 });
                return newItems;
            }
        });
    };

    // ... (các hàm updateQuantity, removeFromCart, getTotal, clearCart giữ nguyên) ...
    const updateQuantity = (productId, quantity) => {
        if (quantity <= 0) { removeFromCart(productId); return; }
        setCartItems(prevItems => prevItems.map(item => item.id === productId ? { ...item, quantity: quantity } : item));
    };

    const removeFromCart = (productId) => {
        setCartItems(prevItems => prevItems.filter(item => item.id !== productId));
        toast.warning("Đã xóa sản phẩm khỏi giỏ hàng.", { theme: "colored", autoClose: 1500 });
    };

    const getTotal = () => {
        return cartItems.reduce((total, item) => total + (Number(item.price) * Number(item.quantity)), 0);
    };
    
    const clearCart = () => { setCartItems([]); };


    const value = { cartItems, addToCart, updateQuantity, removeFromCart, getTotal, clearCart };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};