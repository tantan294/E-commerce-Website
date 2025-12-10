

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
const Header = () => {
    const { user, logout } = useAuth();
    const { cartItems } = useCart();
    const cartCount = cartItems.length;

    // Component NavItem ĐÃ SỬA để xử lý cả Internal và External Links
    const NavItem = ({ to, children }) => {
        const isExternal = to.startsWith('http') || to.startsWith('#');
        
        const content = (
            <li className="nav-item">
                {isExternal ? (
                    // External Link (Mở tab mới hoặc neo)
                    <a href={to} target={to.startsWith('http') ? "_blank" : "_self"} rel="noopener noreferrer" className="nav-link-item">
                        {children}
                    </a>
                ) : (
                    // Internal Link (React Router Link)
                    <Link to={to} className="nav-link-item">
                        {children}
                    </Link>
                )}
            </li>
        );
        return content;
    };
    const navigate = useNavigate();

    const handleSearch = (e) => {
        e.preventDefault();
        const keyword = e.target.search.value; // Lấy giá trị từ input có name="search"
        if (keyword.trim()) {
            // Chuyển hướng đến trang /products với query parameter
            navigate(`/products?keyword=${encodeURIComponent(keyword.trim())}`);
        } else {
            // Nếu rỗng, chuyển hướng về trang /products
            navigate('/products');
        }
    };
    const renderAuthIcon = () => {
        if (user) {
            return (
                // Dropdown cho User đã đăng nhập
                <div className="user-dropdown-container">
                    <img className="icon-size" src="/images/ico_user.png" alt="User" />
                    <div className="user-dropdown-menu">
                        <p className="user-name">Hi, {user.username}</p>
                        
                        {/* Admin Link (Phân quyền) */}
                        {user.role === 'admin' && (
                             <Link to="/admin/dashboard" className="admin-link">Admin Panel</Link>
                        )}
                        <button onClick={logout} className="logout-btn">Logout</button>
                    </div>
                </div>
            );
        }
        // Link Đăng nhập nếu chưa login
        return <Link to="/login"><img className="icon-size" src="/images/ico_user.png" alt="Login" /></Link>;
    };

    return (
        <header className="main-header">
            <div className="container header-content">
                
                {/* 1. LOGO */}
                <h1 className="header-logo">
                    <Link to="/"><img className="" src="/images/hehe.png" alt="Logo" /></Link>
                </h1>

                {/* 2. THANH TÌM KIẾM (Ẩn/Hiện bằng CSS Media Query) */}
               <form onSubmit={handleSearch} className="search-container-desktop">
                
                    <input
                        type="text"
                        name="search" // <--- QUAN TRỌNG: Thêm thuộc tính name
                        placeholder="Search..."
                        className="search-input"
                    />
                    
                </form>

                {/* 3. MENU ĐIỀU HƯỚNG */}
                <nav className="main-nav">
                    <ul className="nav-list">
                        <NavItem to="/">Home</NavItem>
                        <NavItem to="/products">Shop</NavItem>
                        <NavItem to="/#product">Product</NavItem>
                        
                        {/* Blog (External Link) */}
                        <NavItem to="https://web.facebook.com/thanhh.tunnn">Blog</NavItem> 
                        
                        <NavItem to="/#featured">Featured</NavItem>
                        
                        {/* Admin Link */}
                        {user && user.role === 'admin' && (
                            <NavItem to="/admin/dashboard">Admin</NavItem>
                        )}
                    </ul>
                </nav>

                {/* 4. ICONS VÀ AUTH */}
                <div className="header-icons-wrapper">
                    {/* Search Icon Mobile */}
                    <a href="#none" className="search-icon-mobile"><img className="icon-size" src="/images/ico_search.png" alt="Search" /></a>
                    
                    {renderAuthIcon()}
                   
                    
                    {/* Cart Icon */}
                    <Link to="/cart" className="cart-icon-wrapper">
                        <span className="icon-count bg-black">{cartCount}</span>
                        <img className="icon-size" src="/images/ico_bag.png" alt="Cart" />
                    </Link>
                </div>
            </div>
        </header>
    );
};

export default Header;