// frontend/src/App.jsx

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Context Providers
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx'; 

// Components Layout
import Header from './components/Header';
import Footer from './components/Footer';

// Pages - Public
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ProductList from './pages/ProductList'; // Trang Shop All
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout'; 
import OrderHistory from './pages/OrderHistory';

// Components - Route Protection
import AdminRoute from './components/AdminRoute';

// Pages - Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import ProductManagement from './pages/admin/ProductManagement';
import OrderManagement from './pages/admin/OrderManagement';


function App() {
    return (
        <Router>
            {/* Context Providers */}
            <AuthProvider>
                <CartProvider> 
                    
                    {/* Toast Container */}
                    <ToastContainer position="bottom-right" autoClose={3000} />
                    
                    <Header />

                    <main className="min-h-screen"> 
                        <Routes>
                            {/* ======== 1. PUBLIC ROUTES (Truy cập không cần đăng nhập) ======== */}
                            
                            {/* Trang chủ */}
                            <Route path="/" element={<Home />} />
                            
                            {/* Trang Shop All / Product List */}
                            <Route path="/products" element={<ProductList />} /> 

                            {/* Chi tiết Sản phẩm (sử dụng ID động) */}
                            <Route path="/products/:id" element={<ProductDetail />} />
                            
                            {/* Đăng nhập / Đăng ký */}
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            
                            {/* Giỏ hàng và Thanh toán (Không cần PrivateRoute) */}
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/checkout" element={<Checkout />} /> 
                            <Route path="/orders" element={<OrderHistory />} />
                            {/* ======== 2. ADMIN PRIVATE ROUTES (Bảo vệ bằng AdminRoute) ======== */}
                            {/* Sử dụng Layout Route: Chỉ cần một Route cha dùng AdminRoute */}
                            <Route path="/admin" element={<AdminRoute />}>
                                <Route path="dashboard" element={<AdminDashboard />} />
                                <Route path="products" element={<ProductManagement />} />
                                <Route path="orders" element={<OrderManagement />} />
                            </Route>

                            {/* ======== 3. 404 NOT FOUND ======== */}
                            <Route path="*" element={<h1 className="text-center text-4xl mt-10">404 - Trang không tồn tại</h1>} />
                        </Routes>
                    </main>

                    <Footer />

                </CartProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;