import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const AdminRoute = () => {
    const { user, isAuthenticated, loading } = useAuth();
    
    if (loading) {
        return <div className="text-center mt-20 text-xl text-gray-600">Đang tải...</div>; 
    }

    if (!isAuthenticated || user.role !== 'admin') {
        toast.error("Bạn không có quyền truy cập trang này.", { theme: "colored" });
        return <Navigate to="/" replace />; 
    }

    return <Outlet />; 
};

export default AdminRoute;