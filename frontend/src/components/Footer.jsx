// frontend/src/components/Footer.jsx

import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="main-footer">
            <div className="container">
                <div className="footer-grid">
                    
                    {/* Column 1: About Us */}
                    <div className="footer-col">
                        <h3 className="footer-title">About Us</h3>
                        <ul className="footer-list">
                            <li><Link to="/about" className="footer-link">Our Shops</Link></li>
                            <li><Link to="/contact" className="footer-link">Contact</Link></li>
                            <li><a href="#none" className="footer-link">Artists</a></li>
                            <li><a href="#none" className="footer-link">Local Giving</a></li>
                            <li><a href="#none" className="footer-link">Press</a></li>
                        </ul>
                    </div>

                    {/* Column 2: Newsletter */}
                    <div className="newsletter-col">
                        <h3 className="newsletter-title">Sign Up For Our Newsletter To Receive Notifications And Other Promotions</h3>
                        <div className="newsletter-form">
                            <input
                                type="email"
                                placeholder="Email address..."
                                className="newsletter-input"
                            />
                            <button className="subscribe-button">Subscribe</button>
                        </div>
                    </div>

                    {/* Column 3: Customer Services */}
                    <div className="footer-col">
                        <h3 className="footer-title">Customer Services</h3>
                        <ul className="footer-list">
                            <li><a href="#none" className="footer-link">FAQs</a></li>
                            <li><a href="#none" className="footer-link">Store Locator</a></li>
                            <li><a href="#none" className="footer-link">Returns</a></li>
                            <li><a href="#none" className="footer-link">Shipping Information</a></li>
                            <li><a href="#none" className="footer-link">Wholesale</a></li>
                        </ul>
                    </div>
                </div>

                {/* Copyright */}
                <div className="copyright-section">
                    <p className="copyright-text">Học Viện Công nghệ Bưu chính Viễn Thông</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;