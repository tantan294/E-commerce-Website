// frontend/src/pages/Home.jsx

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext.jsx'; // <-- IMPORT useAuth
import { toast } from 'react-toastify';
import Banner from '../components/Banner'; 
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
const Home = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { addToCart } = useCart(); 
    const { isAuthenticated } = useAuth(); // <-- Lấy trạng thái đăng nhập

    useEffect(() => {
        // ... (Logic fetchProducts đã có) ...
        const fetchProducts = async () => {
            // ... (fetch logic) ...
            try {
                const response = await axiosClient.get('/products');
                setProducts(response.data);
                setLoading(false);
            } catch (err) {
                setError('Không thể tải sản phẩm. Vui lòng kiểm tra Backend.');
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // --- LOGIC ADD TO CART VỚI KIỂM TRA AUTH ---
    const handleAddToCart = (e, product) => {
        e.preventDefault(); // Ngăn chặn Link chuyển hướng
        
        if (!isAuthenticated) {
            toast.warn('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.', { theme: "colored" });
            return;
        }

        if (product.stock > 0) {
            addToCart(product, 1);
            toast.success(`Đã thêm 1 x ${product.name} vào giỏ hàng!`, { theme: "colored" });
        } else {
            toast.error('Sản phẩm này hiện đã hết hàng!');
        }
    };
    // -------------------------------------------

    if (loading) return <div className="text-center py-20 text-2xl">Đang tải dữ liệu...</div>;
    if (error) return <div className="text-center py-20 text-xl text-red-600">{error}</div>;

    // --- PRODUCT CARD COMPONENT (Đã sửa nút Add to Cart) ---
    const ProductCard = ({ product }) => (
        <li className="product-card group-hover-container">
            <Link to={`/products/${product.id}`}>
                {product.stock === 0 && (
                    <span className="product-tag out-of-stock">Out of stock</span>
                )}
                
                <div className="product-card-image">
                    <img className="image" src={product.image_url || "/images/img_product.webp"} alt={product.name} />
                </div>
                
                <div className="product-rating">
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                </div>
                
                <h3 className="product-title">{product.name}</h3>
                
                <div className="product-price-action">
                    <div className="product-action-inner">
                        <div className="product-price">
                            <span>${Number(product.price).toFixed(2)}</span>
                        </div>
                        
                        {/* NÚT ADD TO CART ĐÃ CHUYỂN ĐỔI VÀ DÙNG LOGIC AUTH */}
                        <button 
                            type="button"
                            // Gửi event và product object vào hàm xử lý
                            onClick={(e) => handleAddToCart(e, product)} 
                            disabled={product.stock <= 0}
                            className="add-to-cart-link"
                        >
                            {product.stock > 0 ? 'Add to cart' : 'Sold Out'}
                        </button>
                        
                    </div>
                </div>
            </Link>
        </li>
    );
    // -------------------------------------------------------------

    return (
        <main>
            {/* 1. Banner Section */}
            <Banner />

            {/* 2. Feature Icons Section */}
            <section className="feature-icons-section bg-gray">
                {/* ... */}
            </section>
            

            {/* 4. Bestseller Section (Sử dụng ProductCard) */}
           <section className="bestseller-section bg-gray">
                <div className="container">
                    
                    {/* Header Bestseller */}
                    <div className="section-header bestseller-header-slider"> {/* Thêm class cho vị trí nút */}
                        <div>
                            <h2 className="section-title">Bestseller</h2>
                            <p className="section-subtitle text-lightGray">Experience the best products at our store!</p>
                        </div>
                        <Link to="/products" className="view-all-button">View All</Link>
                    </div>

                    {/* SWIPER CAROUSEL */}
                    <div className="product-slider-wrapper">
                        <Swiper
                            modules={[Navigation]}
                            spaceBetween={28} // gap-7
                            slidesPerView={1}
                            navigation={{ 
                                nextEl: '.swiper-button-next-custom', 
                                prevEl: '.swiper-button-prev-custom' 
                            }}
                            loop={true}
                            breakpoints={{
                                768: { slidesPerView: 3, spaceBetween: 28 }, // 3 cột trên MD
                                1024: { slidesPerView: 4, spaceBetween: 28 }, // 4 cột trên LG
                            }}
                            className="bestseller-swiper"
                        >
                            {products.map(product => (
                                <SwiperSlide key={product.id}>
                                    <ProductCard product={product} /> 
                                </SwiperSlide>
                            ))}
                            
                            {/* Dữ liệu khi không có sản phẩm */}
                            {products.length === 0 && (
                                <div className="no-products-message">Chưa có sản phẩm nào để hiển thị.</div>
                            )}
                            
                        </Swiper>

                       
                    </div>
                </div>
            </section>
        </main>
    );
};

export default Home;