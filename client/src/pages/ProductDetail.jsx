import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct, getRecommendations, getProductReviews, addReview, getMyOrders } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { FiShoppingCart, FiHeart, FiStar, FiMinus, FiPlus, FiChevronLeft } from 'react-icons/fi';
import { addToWishlist } from '../api';
import toast from 'react-hot-toast';
import './ProductDetail.css';

export default function ProductDetail() {
    const { id } = useParams();
    const { addToCart } = useCart();
    const { user, isAdmin } = useAuth();
    const [product, setProduct] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [quantity, setQuantity] = useState(1);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [loading, setLoading] = useState(true);
    const [reviewLoading, setReviewLoading] = useState(false);
    const [activeImage, setActiveImage] = useState(0);
    const [selectedSample, setSelectedSample] = useState(null);
    const [showNotes, setShowNotes] = useState(false);
    const [canReview, setCanReview] = useState(false);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            getProduct(id),
            getRecommendations(id).catch(() => ({ data: { recommendations: [] } })),
            getProductReviews(id).catch(() => ({ data: { reviews: [] } })),
            user && !isAdmin ? getMyOrders().catch(() => ({ data: { orders: [] } })) : Promise.resolve({ data: { orders: [] } }),
        ]).then(([productRes, recsRes, reviewsRes, ordersRes]) => {
            setProduct(productRes.data.product);
            setRecommendations(recsRes.data.recommendations);
            setReviews(reviewsRes.data.reviews);
            const deliveredOrders = ordersRes?.data?.orders || [];
            const hasDeliveredPurchase = deliveredOrders.some((order) =>
                order.status === 'Delivered' &&
                order.orderItems?.some((item) => {
                    const itemProductId = typeof item.product === 'string' ? item.product : item.product?._id;
                    return itemProductId && itemProductId.toString() === id;
                })
            );
            setCanReview(Boolean(user) && !isAdmin && hasDeliveredPurchase);
            setLoading(false);
            setQuantity(1);
            setActiveImage(0);
        });
    }, [id, user, isAdmin]);

    const handleAddReview = async (e) => {
        e.preventDefault();
        if (!reviewForm.comment.trim()) return toast.error('Please write a comment');
        setReviewLoading(true);
        try {
            const res = await addReview(id, reviewForm);
            setReviews((prev) => [res.data.review, ...prev]);
            setProduct((prev) => prev ? {
                ...prev,
                ratings: res.data.product?.ratings ?? prev.ratings,
                numReviews: res.data.product?.numReviews ?? prev.numReviews,
            } : prev);
            setReviewForm({ rating: 5, comment: '' });
            toast.success('Review added!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add review');
        }
        setReviewLoading(false);
    };

    const handleWishlist = async () => {
        try {
            await addToWishlist(product._id);
            toast.success('Added to wishlist!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed');
        }
    };

    if (loading) return <div className="page-wrapper spinner-wrapper"><div className="spinner"></div></div>;
    if (!product) return <div className="page-wrapper empty-state"><h3>Product not found</h3></div>;

    const imageUrl = product.images?.[activeImage]?.url || product.images?.[0]?.url || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800';
    const effectivePrice = product.discountPrice || product.price;
    const hasDiscount = product.discountPrice && product.discountPrice < product.price;
    const hasExistingReview = Boolean(user && reviews.some((review) => review.user?._id === user.id || review.user?._id === user._id));

    return (
        <div className="product-detail-page page-wrapper">
            <div className="container">
                <Link to="/products" className="back-link"><FiChevronLeft /> Back to Shop</Link>

                <div className="pd-grid">
                    {/* Images */}
                    <div className="pd-images">
                        <div className="pd-main-image">
                            <img src={imageUrl} alt={product.name} />
                            {hasDiscount && (
                                <span className="discount-badge">
                                    -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                                </span>
                            )}
                        </div>
                        {product.images?.length > 1 && (
                            <div className="pd-thumbnails">
                                {product.images.map((img, i) => (
                                    <button
                                        key={i}
                                        className={`thumb ${i === activeImage ? 'active' : ''}`}
                                        onClick={() => setActiveImage(i)}
                                    >
                                        <img src={img.url} alt="" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="pd-info">
                        <span className="pd-brand">{product.brand}</span>
                        <h1 className="pd-name">{product.name}</h1>

                        <div className="pd-rating-row">
                            <div className="stars">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <FiStar key={s} className={s <= Math.round(product.ratings) ? '' : 'empty'} style={s <= Math.round(product.ratings) ? { fill: 'var(--accent-gold)' } : {}} />
                                ))}
                            </div>
                            <span>{product.ratings?.toFixed(1)}</span>
                            <span className="text-muted">({product.numReviews} reviews)</span>
                        </div>

                        <div className="pd-price">
                            <span className="pd-current-price">₹{effectivePrice?.toLocaleString()}</span>
                            {hasDiscount && <span className="price-original">₹{product.price?.toLocaleString()}</span>}
                        </div>

                        <p className="pd-desc">{product.description}</p>

                        <div className="pd-meta-grid">
                            <div className="pd-meta-item">
                                <span className="meta-label">Gender</span>
                                <span className="meta-value">{product.gender}</span>
                            </div>
                            <div className="pd-meta-item">
                                <span className="meta-label">Fragrance</span>
                                <span className="meta-value">{product.fragranceType}</span>
                            </div>
                            <div className="pd-meta-item">
                                <span className="meta-label">Volume</span>
                                <span className="meta-value">{product.volume}</span>
                            </div>
                            <div className="pd-meta-item">
                                <span className="meta-label">Stock</span>
                                <span className={`meta-value ${product.stock === 0 ? 'text-danger' : product.stock <= 5 ? 'text-warning' : ''}`}>
                                    {product.stock === 0 ? 'Out of Stock' : product.stock <= 5 ? `Only ${product.stock} left` : 'In Stock'}
                                </span>
                            </div>
                        </div>

                        {/* 🧪 Try Before You Buy */}
                        <div className="try-before-buy">
                            <div className="tbb-header">
                                <h3>🧪 Try Before You Buy</h3>
                                <span className="tbb-badge">NEW</span>
                            </div>

                            {/* Sample Options */}
                            <div className="tbb-samples">
                                <button
                                    className={`tbb-sample-card ${selectedSample === '2ml' ? 'selected' : ''}`}
                                    onClick={() => setSelectedSample(selectedSample === '2ml' ? null : '2ml')}
                                >
                                    <span className="tbb-sample-size">2ml</span>
                                    <span className="tbb-sample-label">Discovery</span>
                                    <span className="tbb-sample-price">₹{Math.round(effectivePrice * 0.08).toLocaleString()}</span>
                                    <span className="tbb-sample-use">~15 sprays</span>
                                </button>
                                <button
                                    className={`tbb-sample-card ${selectedSample === '5ml' ? 'selected' : ''}`}
                                    onClick={() => setSelectedSample(selectedSample === '5ml' ? null : '5ml')}
                                >
                                    <span className="tbb-sample-size">5ml</span>
                                    <span className="tbb-sample-label">Experience</span>
                                    <span className="tbb-sample-price">₹{Math.round(effectivePrice * 0.15).toLocaleString()}</span>
                                    <span className="tbb-sample-use">~40 sprays</span>
                                </button>
                            </div>

                            {/* Scent Notes Explorer */}
                            <button
                                className={`tbb-explore-btn ${showNotes ? 'active' : ''}`}
                                onClick={() => setShowNotes(!showNotes)}
                            >
                                🌸 Explore Scent Notes {showNotes ? '▲' : '▼'}
                            </button>

                            {showNotes && product.notes && product.notes.length > 0 && (
                                <div className="scent-notes-panel">
                                    <div className="scent-notes-pyramid">
                                        <div className="scent-layer">
                                            <div className="scent-layer-label">
                                                <span className="scent-layer-icon">☀️</span>
                                                <div>
                                                    <strong>Top Notes</strong>
                                                    <small>First impression (0–30 min)</small>
                                                </div>
                                            </div>
                                            <div className="scent-tags">
                                                {product.notes.slice(0, Math.ceil(product.notes.length / 3)).map((note, i) => (
                                                    <span key={i} className="scent-tag top">{note}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="scent-layer">
                                            <div className="scent-layer-label">
                                                <span className="scent-layer-icon">🌿</span>
                                                <div>
                                                    <strong>Heart Notes</strong>
                                                    <small>The character (30 min–4 hr)</small>
                                                </div>
                                            </div>
                                            <div className="scent-tags">
                                                {product.notes.slice(Math.ceil(product.notes.length / 3), Math.ceil(product.notes.length * 2 / 3)).map((note, i) => (
                                                    <span key={i} className="scent-tag heart">{note}</span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="scent-layer">
                                            <div className="scent-layer-label">
                                                <span className="scent-layer-icon">🪵</span>
                                                <div>
                                                    <strong>Base Notes</strong>
                                                    <small>The lasting trail (4+ hr)</small>
                                                </div>
                                            </div>
                                            <div className="scent-tags">
                                                {product.notes.slice(Math.ceil(product.notes.length * 2 / 3)).map((note, i) => (
                                                    <span key={i} className="scent-tag base">{note}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {product.moodTags && product.moodTags.length > 0 && (
                                        <div className="scent-mood">
                                            <span className="scent-mood-label">Mood:</span>
                                            {product.moodTags.map((tag, i) => (
                                                <span key={i} className="scent-mood-tag">{tag}</span>
                                            ))}
                                        </div>
                                    )}

                                    {product.seasonTags && product.seasonTags.length > 0 && (
                                        <div className="scent-mood">
                                            <span className="scent-mood-label">Best In:</span>
                                            {product.seasonTags.map((tag, i) => (
                                                <span key={i} className="scent-mood-tag season">{tag}</span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {!isAdmin && (
                            <div className="pd-actions">
                                <div className="quantity-selector">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><FiMinus /></button>
                                    <span>{quantity}</span>
                                    <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}><FiPlus /></button>
                                </div>
                                <button
                                    className="btn btn-primary btn-lg"
                                    onClick={() => {
                                        if (selectedSample) {
                                            const samplePrice = selectedSample === '2ml' ? Math.round(effectivePrice * 0.08) : Math.round(effectivePrice * 0.15);
                                            const sampleProduct = {
                                                ...product,
                                                name: `${product.name} (${selectedSample} Sample)`,
                                                price: samplePrice,
                                                discountPrice: 0,
                                            };
                                            addToCart(sampleProduct, 1);
                                            toast.success(`${selectedSample} sample added to cart!`);
                                        } else {
                                            addToCart(product, quantity);
                                        }
                                    }}
                                    disabled={product.stock === 0}
                                    id="add-to-cart-detail"
                                >
                                    <FiShoppingCart /> {selectedSample ? `Add ${selectedSample} Sample` : 'Add to Cart'}
                                </button>
                                {user && (
                                    <button className="btn btn-secondary wishlist-btn" onClick={handleWishlist} id="add-to-wishlist">
                                        <FiHeart />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Reviews Section */}
                <section className="reviews-section">
                    <h2 className="section-title">Customer Reviews</h2>

                    {user && !isAdmin && canReview && !hasExistingReview && (
                        <form className="review-form card" onSubmit={handleAddReview}>
                            <h3>Write a Review</h3>
                            <div className="review-rating-select">
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        className={`rating-star ${s <= reviewForm.rating ? 'active' : ''}`}
                                        onClick={() => setReviewForm((prev) => ({ ...prev, rating: s }))}
                                    >
                                        <FiStar />
                                    </button>
                                ))}
                            </div>
                            <textarea
                                className="form-control"
                                placeholder="Share your experience..."
                                rows={3}
                                value={reviewForm.comment}
                                onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                            />
                            <button className="btn btn-primary btn-sm" type="submit" disabled={reviewLoading}>
                                {reviewLoading ? 'Submitting...' : 'Submit Review'}
                            </button>
                        </form>
                    )}

                    {user && !isAdmin && !canReview && (
                        <div className="review-form card">
                            <h3>Write a Review</h3>
                            <p className="text-muted">Only customers who purchased and received this product can rate and review it.</p>
                        </div>
                    )}

                    {user && !isAdmin && canReview && hasExistingReview && (
                        <div className="review-form card">
                            <h3>Write a Review</h3>
                            <p className="text-muted">You have already reviewed this product.</p>
                        </div>
                    )}

                    <div className="reviews-list">
                        {reviews.length === 0 ? (
                            <p className="text-muted" style={{ textAlign: 'center' }}>No reviews yet. Be the first!</p>
                        ) : (
                            reviews.map((review) => (
                                <div key={review._id} className="review-item card">
                                    <div className="review-header">
                                        <strong>{review.user?.name || 'User'}</strong>
                                        <div className="stars">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <FiStar key={s} className={s <= review.rating ? '' : 'empty'} style={s <= review.rating ? { fill: 'var(--accent-gold)', fontSize: '0.85rem' } : { fontSize: '0.85rem' }} />
                                            ))}
                                        </div>
                                    </div>
                                    <p>{review.comment}</p>
                                    <span className="review-date">{new Date(review.createdAt).toLocaleDateString()}</span>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Recommendations */}
                {recommendations.length > 0 && (
                    <section className="recommendations-section">
                        <h2 className="section-title">You May Also Like</h2>
                        <div className="products-grid">
                            {recommendations.map((p) => (
                                <ProductCard key={p._id} product={p} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </div>
    );
}
