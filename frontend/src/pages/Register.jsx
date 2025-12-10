// frontend/src/pages/Register.jsx (Sử dụng cấu trúc Tabbed)

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { toast } from 'react-toastify';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '', email: '', password: '', 
        // Các trường khác không được sử dụng trong DB Model hiện tại, nhưng giữ để khớp Form
        fullName: '', phone: '', address: '' 
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            // Chỉ gửi các trường cần thiết cho Model User
            const { username, email, password } = formData;
            await axiosClient.post('/auth/register', { username, email, password });
            
            toast.success('Đăng ký thành công! Vui lòng đăng nhập.', { theme: "colored" });
            navigate('/login');

        } catch (err) {
            const message = err.response?.data?.details || 'Đăng ký thất bại. Email hoặc Username đã tồn tại.';
            setError(message);
            toast.error(message);
        }
    };

    // Class cho Tab Active/Inactive
    const activeTabClass = "tab-btn active font-semibold text-black border-b-2 border-black";
    const inactiveTabClass = "tab-btn font-semibold text-gray-500 hover:text-black";
    
    // Class cho input và button
    const inputClass = "mt-2 w-full h-[50px] border border-gray p-5 rounded-lg text-[14px]";
    const buttonClass = "w-full uppercase h-[50px] bg-black text-white font-semibold text-sm px-4 flex-1 rounded-lg hover:bg hover:bg-white border hover:border-black hover:text-black transition-all";

    return (
        <section className="pt-20">
            <div className="pt-20">
                <h2 className="text-3xl font-semibold text-center ">Account</h2>
                <div className="container">
                    <div className="max-w-xl mx-auto">
                        
                        {/* Tabs (Chuyển thành Link) */}
                        <div className="flex gap-8 mb-6 border-b border-gray-300 justify-center">
                            <Link 
                                to="/login" 
                                className={`px-4 py-2 ${inactiveTabClass}`} 
                            >
                                Sign In
                            </Link>
                            <Link 
                                to="/register" 
                                className={`px-4 py-2 ${activeTabClass}`}
                            >
                                Sign Up
                            </Link>
                        </div>

                        {/* Register Form */}
                        <div id="registerTab" className="tab-content">
    <h2 className="font-semibold text-2xl auth-title-secondary">Create Account</h2>
    
    <form onSubmit={handleSubmit} className="auth-form-wrapper">
        
        {/* Thông báo lỗi */}
        {error && <span className="auth-error-message">{error}</span>}

        {/* Username */}
        <div className="auth-input-wrapper">
            <input 
                id="registerUsername" 
                type="text" 
                name="username"
                value={formData.username} 
                onChange={handleChange} 
                className="auth-input" 
                placeholder="Username*" 
                required 
            />
        </div>

        {/* Email */}
        <div className="auth-input-wrapper">
            <input 
                id="registerEmail" 
                type="email" 
                name="email"
                value={formData.email} 
                onChange={handleChange} 
                className="auth-input" 
                placeholder="Email*" 
                required 
            />
        </div>

        {/* Full Name */}
        <div className="auth-input-wrapper">
            <input 
                id="registerFullName" 
                type="text" 
                name="fullName"
                value={formData.fullName} 
                onChange={handleChange} 
                className="auth-input" 
                placeholder="Full Name" 
            />
        </div>

        {/* Phone */}
        <div className="auth-input-wrapper">
            <input 
                id="registerPhone" 
                type="tel" 
                name="phone"
                value={formData.phone} 
                onChange={handleChange} 
                className="auth-input" 
                placeholder="Phone" 
            />
        </div>

        {/* Password */}
        <div className="auth-input-wrapper">
            <input
                id="registerPassword"
                type="password"
                name="password"
                value={formData.password} 
                onChange={handleChange} 
                className="auth-input"
                placeholder="Password*"
                required
            />
        </div>

        {/* Address */}
        <div className="auth-input-wrapper">
            <input
                id="registerAddress"
                type="text"
                name="address"
                value={formData.address} 
                onChange={handleChange} 
                className="auth-input"
                placeholder="Address"
            />
        </div>

        <button
            type="submit"
            className="auth-submit-btn" // Sử dụng class CSS thuần
        >
            Register
        </button>
    </form>
</div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Register;