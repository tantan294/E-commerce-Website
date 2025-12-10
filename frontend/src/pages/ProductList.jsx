// frontend/src/pages/ProductList.jsx

import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom'; // <-- BỔ SUNG useSearchParams
import axiosClient from '../api/axiosClient';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx'; // <-- BỔ SUNG useAuth
import { toast } from 'react-toastify';

const ProductList = () => {
    const { addToCart } = useCart(); 
    const { isAuthenticated } = useAuth();
    
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // LẤY THAM SỐ TỪ URL
    const [searchParams] = useSearchParams();
    const keyword = searchParams.get('keyword');
    const categoryFilter = searchParams.get('category'); 

    // --- LOGIC FETCH SẢN PHẨM ---
    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setError(null);
            try {
                // Xây dựng chuỗi query: ưu tiên keyword, sau đó đến category
                let query = '';
                if (keyword) {
                    query = `keyword=${encodeURIComponent(keyword)}`; 
                } else if (categoryFilter) {
                    query = `category=${encodeURIComponent(categoryFilter)}`;
                }
                
                // GỌI API BACKEND VỚI QUERY PARAMETER
                const response = await axiosClient.get(`/products?${query}`);
                let fetchedProducts = response.data;
                
                // --- Lọc tại Frontend nếu chỉ có tham số Category và Backend không lọc ---
                // Nếu Backend đã có API lọc category, bạn có thể xóa khối if này.
                if (!keyword && categoryFilter) {
                     fetchedProducts = fetchedProducts.filter(p => 
                        p.category && p.category.toLowerCase() === categoryFilter.toLowerCase()
                     );
                }
                // -----------------------------------------------------------------------

                setProducts(fetchedProducts);
                setLoading(false);
            } catch (err) {
                setError('Không thể tải danh sách sản phẩm. Vui lòng kiểm tra Backend.');
                setLoading(false);
            }
        };
        fetchProducts();
    }, [keyword, categoryFilter]); // RENDER LẠI KHI THAM SỐ THAY ĐỔI

    // Logic kiểm tra đăng nhập và thêm vào giỏ hàng
    const handleAddToCart = (e, product) => {
        e.preventDefault();
        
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

    if (loading) return <div className="text-center py-20 text-2xl">Đang tải sản phẩm...</div>;
    if (error) return <div className="text-center py-20 text-xl text-red-600">{error}</div>;

    // Xác định tiêu đề trang
    const pageTitle = keyword 
        ? `Kết quả tìm kiếm cho: "${keyword}"` 
        : (categoryFilter ? `${categoryFilter} Collection` : 'Tất cả các sản phẩm');


    // --- Product Card Component (ĐÃ SỬA LỖI CÚ PHÁP LẶP LẠI) ---
    const ProductCard = ({ product }) => (
        <li className="product-card group-hover-container">
            <Link to={`/products/${product.id}`} onClick={() => window.scrollTo(0, 0)}>
                {product.stock === 0 && (
                    <span className="product-tag out-of-stock">Out of stock</span>
                )}
                
                <div className="product-card-image">
                    <img className="image" src={product.image_url || "/images/img_product.webp"} alt={product.name} />
                </div>
                
                <div className="product-rating">
                    {/* SỬA LỖI CÚ PHÁP: Chỉ cần 5 sao (hoặc dùng vòng lặp) */}
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_active.png" alt="" />
                    <img className="icon-size rating-star" src="/images/ico_star_gray.png" alt="" />
                </div>
                
                <h3 className="product-title">{product.name}</h3>
                
                <div className="product-price-action">
                    <div className="product-action-inner">
                        <div className="product-price">
                            <span>${Number(product.price).toFixed(2)}</span>
                        </div>
                        <button 
                            type="button"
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
        <section className="product-list-page-section">
            <div className="container">
                <h1 className="list-page-title">{pageTitle} ({products.length})</h1>
                
                <ul className="product-grid mt-8">
                    {products.length > 0 ? (
                        products.map(product => (
                            <ProductCard key={product.id} product={product} />
                        ))
                    ) : (
                        <li className="no-products-message">
                            {keyword ? `Không tìm thấy sản phẩm nào khớp với "${keyword}".` : 'Hiện chưa có sản phẩm nào trong cửa hàng.'}
                        </li>
                    )}
                </ul>
            </div>
        </section>
    );
};

export default ProductList;