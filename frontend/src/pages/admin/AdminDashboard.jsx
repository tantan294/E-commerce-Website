// frontend/src/pages/admin/AdminDashboard.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from "../../api/axiosClient";
const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);
    
    // --- Lấy dữ liệu Thống kê từ Backend ---
    useEffect(() => {
        const fetchStats = async () => {
            try {
                // API GET /api/admin/stats/revenue (Cần Token Admin)
                const response = await axiosClient.get('/admin/stats/revenue');
                setStats(response.data);
            } catch (error) {
                console.error('Không thể tải thống kê', error);
                setStats(null);
            } finally {
                setStatsLoading(false);
            }
        };
        fetchStats();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
    };

    return (
        <div className="admin-dashboard-wrapper">
            <h1 className="admin-title-main">Admin Dashboard</h1>
            
            {/* Vùng Thẻ Chính */}
            <div className="admin-card-grid">
                
                {/* Thẻ Quản lý Sản phẩm */}
                <Link to="/admin/products" className="admin-card product-card-link">
                    <div className="card-icon-group">
                        <svg className="icon-main icon-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                        <h2 className="card-title text-blue">Quản lý Sản phẩm</h2>
                    </div>
                    <p className="card-description">Thêm, sửa, xóa sản phẩm và cập nhật tồn kho.</p>
                </Link>

                {/* Thẻ Quản lý Đơn hàng */}
                <Link to="/admin/orders" className="admin-card order-card-link">
                    <div className="card-icon-group">
                        <svg className="icon-main icon-green" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                        <h2 className="card-title text-green">Quản lý Đơn hàng</h2>
                    </div>
                    <p className="card-description">Xem và cập nhật trạng thái các đơn hàng của khách.</p>
                </Link>

                {/* Thẻ Thống kê Doanh thu (Dữ liệu động) */}
                <div className="admin-card stats-card-link">
                    <div className="card-icon-group">
                        <svg className="icon-main icon-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c1.657 0 3 .895 3 2s-1.343 2-3 2v5m0-5h.01M12 12h.01"></path></svg>
                        <h2 className="card-title text-purple">Thống kê Doanh thu</h2>
                    </div>
                    
                    {statsLoading ? (
                        <p className="stats-loading">Đang tải dữ liệu...</p>
                    ) : stats ? (
                        <>
                            <p className="stats-figure-large">{formatCurrency(stats.totalRevenue)}</p>
                            <p className="stats-label">Tổng Doanh Thu (Delivered/Shipped)</p>
                            <p className="stats-detail">Đơn hàng chờ xử lý: <span className="text-red">{stats.pendingOrders}</span></p>
                            {/* Bạn có thể vẽ biểu đồ dựa trên stats.monthlyRevenue */}
                        </>
                    ) : (
                         <p className="stats-error">Không thể kết nối đến API thống kê.</p>
                    )}
                </div>
            </div>

            
        </div>
    );
};

export default AdminDashboard;