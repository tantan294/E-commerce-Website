// frontend/src/context/AuthContext.jsx (ĐÃ CHUYỂN TỪ .js SANG .jsx)

import React, { createContext, useState, useEffect, useContext } from 'react';
import axiosClient from '../api/axiosClient';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify'; // <--- BỔ SUNG TOASTIFY

// 1. Tạo Context
const AuthContext = createContext();

// Hook tùy chỉnh để sử dụng Context dễ dàng hơn
export const useAuth = () => useContext(AuthContext);

// 2. Component Provider
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // --- 3. useEffect: Khôi phục phiên đăng nhập từ Local Storage ---
    useEffect(() => {
        const loadUser = () => {
            const userData = localStorage.getItem('user');

            if (userData) {
                try {
                    // Phân tích JSON và cập nhật state
                    setUser(JSON.parse(userData));
                } catch (e) {
                    console.error("Lỗi phân tích JSON từ localStorage:", e);
                    localStorage.clear(); 
                }
            }
            setLoading(false);
        };
        
        loadUser();
    }, []);

    // --- 4. Hàm Login: Gọi API và lưu Token ---
    const login = async (email, password) => {
        const res = await axiosClient.post('/auth/login', { email, password });
        
        const { token, user: userData } = res.data;

        // Lưu token và user vào Local Storage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Cập nhật trạng thái
        setUser(userData);
        // THÔNG BÁO THÀNH CÔNG
        toast.success(`Chào mừng, ${userData.username}!`, { theme: "colored" });
    };

    // --- 5. Hàm Logout: Xóa Token và chuyển hướng ---
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        // THÔNG BÁO LOGOUT
        toast.info("Đã đăng xuất.", { theme: "colored" });
        navigate('/login'); // Chuyển hướng về trang đăng nhập
    };

    // Giá trị cung cấp cho các component con
    const value = {
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user, // true nếu user tồn tại
    };

    return (
        <AuthContext.Provider value={value}>
            {/* Chỉ render children khi quá trình kiểm tra loading đã hoàn tất */}
            {!loading && children} 
        </AuthContext.Provider>
    );
};