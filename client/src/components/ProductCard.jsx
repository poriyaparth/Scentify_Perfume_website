import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FiShoppingCart, FiHeart, FiStar, FiEye } from 'react-icons/fi';
import { addToWishlist } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
    const { addToCart } = useCart();
    const { user, isAdmin } = useAuth();
    const imageUrl = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400';
    const effectivePrice = product.discountPrice || product.price;
    const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
    const discountPercent = hasDiscount ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

    const handleWishlist = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) return toast.error('Please login first');
        try {
            await addToWishlist(product._id);
            toast.success('Added to wishlist ♥');
        } catch { toast.error('Failed'); }
    };

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product);
        toast.success(`${product.name} added to cart`);
    };

    return (
        <Link to={`/products/${product._id}`} className="product-card" id={`product-${product._id}`}>
            <div className="pc-image-wrapper">
                <img src={imageUrl} alt={product.name} className="pc-image" loading="lazy" />

                {/* Badges */}
                {hasDiscount && <span className="pc-badge pc-badge-sale">-{discountPercent}%</span>}
                {product.stock <= 5 && product.stock > 0 && <span className="pc-badge pc-badge-low">Only {product.stock} left</span>}
                {product.stock === 0 && <span className="pc-badge pc-badge-out">Sold Out</span>}

                {/* Hover overlay */}
                <div className="pc-overlay">
                    {!isAdmin && (
                        <>
                            <button className="pc-action-btn" onClick={handleAddToCart} disabled={product.stock === 0} title="Add to Cart">
                                <FiShoppingCart />
                            </button>
                            <button className="pc-action-btn" onClick={handleWishlist} title="Wishlist">
                                <FiHeart />
                            </button>
                        </>
                    )}
                    <span className="pc-action-btn" title="Quick View"><FiEye /></span>
                </div>
            </div>

            <div className="pc-body">
                <span className="pc-brand">{product.brand}</span>
                <h3 className="pc-name">{product.name}</h3>
                <div className="pc-meta">
                    <span className="pc-tag">{product.fragranceType}</span>
                    <span className="pc-tag">{product.volume}</span>
                </div>
                <div className="pc-footer">
                    <div className="pc-price-group">
                        <span className="pc-price">₹{effectivePrice?.toLocaleString()}</span>
                        {hasDiscount && <span className="pc-price-old">₹{product.price?.toLocaleString()}</span>}
                    </div>
                    <div className="pc-rating">
                        <FiStar className="pc-star" />
                        <span>{product.ratings?.toFixed(1)}</span>
                        <span className="pc-reviews">({product.numReviews})</span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
