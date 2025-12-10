// frontend/src/components/Banner.jsx

import React from 'react';
import { Link } from 'react-router-dom';

const Banner = () => {
    return (
        <section className="banner-section">
            {/* Ảnh nền */}
            <img className="banner-image animate-zoomIn" src="/images/img_banner.webp" alt="Banner" />
            
            {/* Nội dung Banner (Đã được căn giữa tuyệt đối bằng CSS) */}
            <div className="banner-content-wrapper">
                <h2 className="banner-title animate-slideInLeft">
                    Harmony in Design: <br />
                    Blending Form and Function
                </h2>

                {/* Nút Shop now */}
                <Link
                    to="/products"
                    style={{ animationDelay: '0.3s' }} 
                    className="banner-button animate-slideInLeft"
                >
                    Shop now
                </Link>
            </div>
        </section>
    );
};

export default Banner;