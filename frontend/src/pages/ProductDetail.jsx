// frontend/src/pages/ProductDetail.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from 'react-toastify';

const ProductDetail = () => {
    const { id } = useParams();
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();
    
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [error, setError] = useState(null); 
    const [relatedProducts, setRelatedProducts] = useState([]); 
    
    // STATE: Theo dõi tab đang hoạt động
    const [activeTab, setActiveTab] = useState('Description'); 

    // --- LOGIC FETCH SẢN PHẨM CHÍNH VÀ LIÊN QUAN ---
    useEffect(() => {
        const fetchProductAndRelated = async () => {
            try {
                // 1. Fetch sản phẩm chính
                const detailResponse = await axiosClient.get(`/products/${id}`);
                setProduct(detailResponse.data);

                // 2. Fetch tất cả sản phẩm để tìm sản phẩm liên quan
                const allResponse = await axiosClient.get('/products');
                const allProducts = allResponse.data;
                
                // Lọc bỏ sản phẩm hiện tại và lấy tối đa 4 sản phẩm
                const filtered = allProducts
                    .filter(p => p.id !== detailResponse.data.id)
                    .slice(0, 4);
                
                setRelatedProducts(filtered);
                setLoading(false);

            } catch (err) {
                setError('Không thể tải chi tiết sản phẩm.');
                setLoading(false);
            }
        };
        fetchProductAndRelated();
    }, [id]);

    // Hàm điều chỉnh số lượng mua hàng
    const handleQuantityChange = (change) => {
        setQuantity(q => {
            const newQuantity = q + change;
            return Math.max(1, Math.min(product?.stock || 1, newQuantity));
        });
    };

    const handleAddToCart = () => {
        if (!isAuthenticated) {
            toast.warn('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
            return;
        }

        if (product.stock > 0 && quantity > 0) {
            addToCart({ id: product.id, name: product.name, price: product.price, image_url: product.image_url }, quantity);
            toast.success(`Đã thêm ${quantity} x ${product.name} vào giỏ hàng!`);
        } else {
            toast.error('Sản phẩm đã hết hàng!');
        }
    };
    
    // --- PRODUCT CARD COMPONENT (ĐỊNH NGHĨA CHO SẢN PHẨM LIÊN QUAN) ---
    const ProductCard = ({ product }) => (
        <li className="product-card group-hover-container">
            <Link to={`/products/${product.id}`} onClick={() => window.scrollTo(0, 0)}>
                {product.stock === 0 && (<span className="product-tag out-of-stock">Out of stock</span>)}
                
                <div className="product-card-image">
                    <img className="image" src={product.image_url || "/images/img_product.webp"} alt={product.name} />
                </div>
                
                <div className="product-rating">
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                </div>
                
                <h3 className="product-title">{product.name}</h3>
                
                <div className="product-price-action">
                    <div className="product-action-inner">
                        <div className="product-price">
                            <span>${Number(product.price).toFixed(2)}</span> 
                        </div>
                        <Link to={`/products/${product.id}`} className="add-to-cart-link">
                            View Product
                        </Link>
                    </div>
                </div>
            </Link>
        </li>
    );
    // -------------------------------------------------------------
    
    // --- HÀM RENDER NỘI DUNG TABS ĐỘNG ---
    const renderTabContent = () => {
        const productDescription = product.description || "Mô tả chi tiết chưa có sẵn.";
        
        switch (activeTab) {
            case 'Description':
                return (
                    <div className="description-content-wrapper">
                        <p className="tab-description-text text-lightGray">
                            Get a fresh 'fit for spring with the Free People Love Letter Ivory Floral Jacquard Cropped Cami Top! Stretchy jacquard fabric...
                        </p>
                        {product.description && (
                             <p className="tab-description-text text-lightGray">
                                Chi tiết sản phẩm: {productDescription}
                            </p>
                        )}
                    </div>
                );
            case 'Review':
                return (
                    <div className="description-content-wrapper" style={{textAlign: 'center'}}>
                        <p className="tab-description-text text-midGray">
                           Người mua đã đánh giá hài lòng về sản phẩm này.
                        </p>
                    </div>
                );
            case 'Shipping':
                return (
                    <div className="description-content-wrapper" style={{textAlign: 'center'}}>
                        <p className="tab-description-text text-midGray">
                            Thời gian xử lý đơn hàng là 1-2 ngày làm việc. Thời gian giao hàng dự kiến là 3-5 ngày sau khi vận chuyển.
                        </p>
                    </div>
                );
            case 'Return':
                return (
                    <div className="description-content-wrapper"style={{textAlign: 'center'}}>
                        <p className="tab-description-text text-midGray">
                            Sản phẩm được đổi trả trong vòng 14 ngày nếu còn nguyên tem mác và chưa qua sử dụng.
                        </p>
                    </div>
                );
            default:
                return null;
        }
    };
    // ------------------------------------

    if (loading) return <div className="text-center py-20 text-2xl">Đang tải...</div>;
    if (error || !product) return <div className="text-center py-20 text-xl text-red-600">Sản phẩm không tồn tại.</div>;

    return (
        <main>
            <div className="container">
                {/* Breadcrumbs */}
                <ul className="breadcrumbs">
                    <li><Link to="/">Home / </Link></li>
                    <li><Link to ="/products">Shop / </Link></li>
                    <li><span>{product.name}</span></li>
                </ul>

                <div className="product-detail-layout">
                    {/* Cột 1: Ảnh và Thumbnails */}
                    <div className="product-media-column">
                        <ul className="product-thumbnails">
                            <li className="thumbnail-item active"><img className="image" src={product.image_url || '/images/img_product_thumb.avif'} alt="Thumb 1" /></li>
                            <li className="thumbnail-item"><img className="image" src="/images/img_product_thumb2.webp" alt="Thumb 2" /></li>
                            <li className="thumbnail-item"><img className="image" src="/images/img_product_thumb4.webp" alt="Thumb 3" /></li>
                        </ul>
                        <div className="main-image-wrapper">
                            <img src={product.image_url || '/images/img_product_detail.webp'} className="image" alt={product.name} />
                        </div>
                    </div>

                    {/* Cột 2: Thông tin Sản phẩm */}
                    <div className="product-info-column">
                        <h2 className="detail-title">{product.name}</h2>
                        <ul className="detail-rating-list">
                            <li><img className="star-icon" src="/images/ico_star_active.png" alt="" /></li>
                            <li><img className="star-icon" src="/images/ico_star_active.png" alt="" /></li>
                            <li><img className="star-icon" src="/images/ico_star_active.png" alt="" /></li>
                            <li><img className="star-icon" src="/images/ico_star_active.png" alt="" /></li>
                            <li><img className="star-icon" src="/images/ico_star_gray.png" alt="" /></li>
                        </ul>

                        <p className="detail-price-text">${Number(product.price).toFixed(2)}</p>

                        <div className="detail-status-section">
                            <p className="detail-viewing-count"><img className="icon-w-5 animate-flicker" src="/images/ico_eye.png" alt="" /><span>35 people are viewing this right now</span></p>
                            <p className="detail-sold-count"><img className="icon-w-5 animate-zoomInOut" src="/images/ico_fire.png" alt="" /><span className="text-red-600">35 sold in last 18 hours</span></p>
                            <p className="detail-stock-info"><img className="icon-w-5" src="/images/ico_checked.png" alt="" /> <span className="text-green">{product.stock > 0 ? `In stock (${product.stock})` : 'Out of Stock'}</span></p>
                        </div>
                        
                        <p className="detail-description-text text-midGray">{product.description || "Curabitur egestas malesuada volutpat. Nunc vel vestibulum odio, ac pellentesque lacus. Pellentesque dapibus nunc nec est imperdiet..."}</p>

                        {/* Cart Controls */}
                        <div className="detail-cart-controls">
                            <div className="quantity-control-group">
                                <button type="button" onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1} className="quantity-btn">-</button>
                                <input type="text" value={quantity} readOnly className="quantity-input" />
                                <button type="button" onClick={() => handleQuantityChange(1)} disabled={quantity >= product.stock} className="quantity-btn">+</button>
                            </div>

                            <button type="button" onClick={handleAddToCart} disabled={product.stock === 0} className="add-to-cart-btn">
                                {product.stock > 0 ? 'Add To Cart' : 'Out of Stock'}
                            </button>
                            <button type="button" className="wishlist-btn"><img className="icon-w-4" src="/images/ico_heart.png" alt="Wishlist" /></button>
                        </div>

                        {/* Other Actions */}
                        <ul className="detail-actions-list">
                            <li><button type="button" className="action-btn"><img className="icon-w-4" src="/images/ico_reload.png" alt="" />Compare</button></li>
                            <li><button type="button" className="action-btn"><img className="icon-w-4" src="/images/ico_question.png" alt="" />Question</button></li>
                            <li><button type="button" className="action-btn"><img className="icon-w-4" src="/images/ico_shipping.png" alt="" />Shipping info</button></li>
                            <li><button type="button" className="action-btn"><img className="icon-w-4" src="/images/ico_share.png" alt="" />Share</button></li>
                        </ul>

                        {/* Shipping Info Block */}
                        <div className="shipping-info-block">
                            <img className="shipping-icon" src="/images/ico_shipping2.png" alt="" />
                            <p className="shipping-text">
                                Order in the next 22 hours 45 minutes to get it between <br />
                                <span className="font-semibold underline">Tuesday, Oct 22 </span> <span className="text-midGray">and</span>
                                <span className="font-semibold underline"> Saturday, Oct 26</span>
                            </p>
                        </div>

                        {/* Pickup/Payment Block */}
                        <div className="pickup-info-block">
                            <img src="/images/ico_check.png" className="icon-w-6" alt="" />
                            <div className="text-sm">
                                <p className="text-lightGray">Pickup available at <span className="font-semibold text-black"> Akaze store</span></p>
                                <p className="text-xs text-lightGray mt-1">Usually ready in 24 hours</p>
                                <button type="button" className="underline text-xs mt-4">View store information</button>
                            </div>
                        </div>

                        {/* Payment Logos */}
                        <div className="payment-logos-block">
                            <p className="text-sm tracking-widest">Guaranteed Checkout</p>
                            <img className="payment-image" src="/images/img_payment.avif" alt="Payment Methods" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Product Tabs (Description, Review, Shipping, Return) */}
            <div className="product-tabs-section">
                <div className="container">
                    <ul className="product-tabs-list">
                        <li><button type="button" onClick={() => setActiveTab('Description')} className={`tab-description-btn ${activeTab === 'Description' ? 'active-tab' : ''}`}>Description</button></li>
                        <li><button type="button" onClick={() => setActiveTab('Review')} className={`tab-description-btn ${activeTab === 'Review' ? 'active-tab' : 'hidden-lg'}`}>Review</button></li>
                        <li><button type="button" onClick={() => setActiveTab('Shipping')} className={`tab-description-btn ${activeTab === 'Shipping' ? 'active-tab' : 'hidden-lg'}`}>Shipping</button></li>
                        <li><button type="button" onClick={() => setActiveTab('Return')} className={`tab-description-btn ${activeTab === 'Return' ? 'active-tab' : 'hidden-lg'}`}>Return</button></li>
                    </ul>

                    {/* HIỂN THỊ NỘI DUNG DỰA TRÊN STATE */}
                    {renderTabContent()} 
                    
                </div>
            </div>

            {/* --- YOU MAY ALSO LIKE SECTION (HIỂN THỊ DỮ LIỆU ĐỘNG) --- */}
            {relatedProducts.length > 0 && (
                <div className="you-may-like-section">
                    <div className="container">
                        <h2 className="you-may-like-title">Sản phẩm liên quan</h2>
                        
                        <ul className="product-grid mt-8">
                            {relatedProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </main>
    );
};

export default ProductDetail;