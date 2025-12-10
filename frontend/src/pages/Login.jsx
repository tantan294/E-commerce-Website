// frontend/src/pages/Login.jsx

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Login = () => {
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(email, password);
            navigate('/'); 
        } catch (err) {
            const message = err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại.';
            setError(message);
            toast.error(message);
        }
    };

    // Class cho Tab Active/Inactive
    const activeTabClass = "tab-btn active font-semibold text-black border-b-2 border-black";
    const inactiveTabClass = "tab-btn font-semibold text-gray-500 hover:text-black";
    
    // Class cho input và button (Áp dụng từ mẫu)
    const inputClass = "mt-2 w-full h-[50px] border border-gray p-5 rounded-lg text-[14px]";
    const buttonClass = "w-full uppercase h-[50px] bg-black text-white font-semibold text-sm px-4 flex-1 rounded-lg hover:bg hover:bg-white border hover:border-black hover:text-black transition-all";

    return (
        <section className="py-20 border-b">
            <div className="pt-20">
                <h2 className="text-3xl font-semibold text-center">Account</h2>
                <div className="container">
                    <div className="max-w-xl mx-auto">
                        
                        {/* Tabs (Chuyển thành Link) */}
                        <div className="flex gap-8 mb-6 border-b border-gray-300 justify-center">
                            <Link 
                                to="/login" 
                                className={`px-4 py-2 ${activeTabClass}`} 
                            >
                                Sign In
                            </Link>
                            <Link 
                                to="/register" 
                                className={`px-4 py-2 ${inactiveTabClass}`}
                            >
                                Sign Up
                            </Link>
                        </div>

                        {/* Login Form */}
                        <div id="loginTab" className="tab-content">
    <h2 className="font-semibold text-2xl auth-title-secondary">Sign in</h2>
    
    <form onSubmit={handleSubmit} className="auth-form-wrapper">
        
        {/* Email Input */}
        <div className="auth-input-wrapper">
            <input 
                id="loginEmail" 
                type="email" 
                // Sử dụng state và class CSS thuần
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="auth-input" 
                placeholder="Email*" 
                required 
            />
            {/* Hiển thị lỗi từ state React */}
            {error && <span className="auth-error-message">{error}</span>}
        </div>

        {/* Password Input */}
        <div className="auth-input-wrapper">
            <input
                id="loginPassword"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="auth-input"
                placeholder="Password*"
                required
            />
        </div>

        {/* Forgot Password Link */}
        <a href="#none" className="forgot-password-link">
            Forgot password ?
        </a>
        
        {/* Button Login */}
        <button
            type="submit"
            className="auth-submit-btn" // Sử dụng class CSS thuần
        >
            Login
        </button>
    </form>
</div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Login;