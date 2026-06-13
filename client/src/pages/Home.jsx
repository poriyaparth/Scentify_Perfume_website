import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFeaturedProduct, getProducts } from '../api';
import ProductCard from '../components/ProductCard';
import { FiArrowRight, FiDroplet, FiStar, FiShield, FiTruck, FiAward, FiGift } from 'react-icons/fi';
import './Home.css';

export default function Home() {
    const [featured, setFeatured] = useState(null);
    const [topProducts, setTopProducts] = useState([]);
    const [newArrivals, setNewArrivals] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            getFeaturedProduct().catch(() => ({ data: { product: null } })),
            getProducts({ sort: 'rating', limit: 8 }).catch(() => ({ data: { products: [] } })),
            getProducts({ sort: 'newest', limit: 4 }).catch(() => ({ data: { products: [] } })),
        ]).then(([featuredRes, topRes, newRes]) => {
            setFeatured(featuredRes.data.product);
            setTopProducts(topRes.data.products);
            setNewArrivals(newRes.data.products);
            setLoading(false);
        });
    }, []);

    return (
        <div className="home-page">
            {/* ===== HERO ===== */}
            <section className="hero">
                <div className="hero-particles">
                    {[...Array(20)].map((_, i) => <span key={i} className="particle" style={{ '--delay': `${i * 0.5}s`, '--x': `${Math.random() * 100}%`, '--y': `${Math.random() * 100}%` }}></span>)}
                </div>
                <div className="container hero-content">
                    <div className="hero-text">
                        <div className="hero-badge-wrapper">
                            <span className="hero-badge">✦ Luxury Fragrance Collection 2026</span>
                        </div>
                        <h1>
                            Discover Your<br />
                            <span className="gold-text">Signature Scent</span>
                        </h1>
                        <p>Curated luxury perfumes from world-renowned perfumers. Every bottle is a story of elegance, passion, and timeless artistry.</p>
                        <div className="hero-actions">
                            <Link to="/products" className="btn btn-primary btn-lg hero-btn" id="shop-now-btn">
                                Shop Collection <FiArrowRight />
                            </Link>
                            <Link to="/products?fragranceType=Oriental" className="btn btn-secondary btn-lg">
                                Explore Orientals
                            </Link>
                        </div>
                        <div className="hero-stats">
                            <div className="hero-stat">
                                <strong>30+</strong>
                                <span>Premium Fragrances</span>
                            </div>
                            <div className="hero-stat">
                                <strong>9</strong>
                                <span>Luxury Brands</span>
                            </div>
                            <div className="hero-stat">
                                <strong>4.7★</strong>
                                <span>Average Rating</span>
                            </div>
                        </div>
                    </div>
                    <div className="hero-visual">
                        <div className="hero-image-wrapper">
                            <img src="https://images.unsplash.com/photo-1541643600914-78b084683601?w=600" alt="Luxury perfume" />
                            <div className="hero-glow"></div>
                            <div className="hero-float-card card">
                                <FiAward />
                                <div>
                                    <strong>Best Seller</strong>
                                    <span>N°5 Chanel</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="hero-scroll-indicator">
                    <span>Scroll to explore</span>
                    <div className="scroll-line"></div>
                </div>
            </section>

            {/* ===== BRANDS MARQUEE ===== */}
            <section className="brands-strip">
                <div className="brands-marquee">
                    {['Scentify Exclusive', 'Floralis', 'Neptune', 'Timber & Co', 'Noir Collection', 'Desert Rose', 'Zen Fragrances', 'Provence', 'Frost',
                        'Scentify Exclusive', 'Floralis', 'Neptune', 'Timber & Co', 'Noir Collection', 'Desert Rose', 'Zen Fragrances', 'Provence', 'Frost'].map((brand, i) => (
                            <span key={i} className="brand-name">✦ {brand}</span>
                        ))}
                </div>
            </section>

            {/* ===== CATEGORIES ===== */}
            <section className="categories-section container">
                <h2 className="section-title">Shop by Fragrance</h2>
                <p className="section-subtitle">Find the perfect scent that matches your personality</p>
                <div className="categories-grid">
                    {[
                        { name: 'Woody', emoji: '🌲', desc: 'Warm cedarwood, sandalwood & earthy tones', count: '8 perfumes', param: 'Woody', bg: '#2d1810' },
                        { name: 'Fresh', emoji: '🌊', desc: 'Clean aquatic, citrus & green vibes', count: '8 perfumes', param: 'Fresh', bg: '#0d2137' },
                        { name: 'Floral', emoji: '🌸', desc: 'Romantic rose, jasmine & delicate bouquets', count: '8 perfumes', param: 'Floral', bg: '#2d0a1a' },
                        { name: 'Oriental', emoji: '✨', desc: 'Rich oud, saffron & spicy luxury', count: '6 perfumes', param: 'Oriental', bg: '#1a1400' },
                    ].map((cat) => (
                        <Link
                            to={`/products?fragranceType=${cat.param}`}
                            className="category-card"
                            key={cat.name}
                            id={`category-${cat.param.toLowerCase()}`}
                            style={{ '--cat-bg': cat.bg }}
                        >
                            <div className="category-inner">
                                <span className="category-emoji">{cat.emoji}</span>
                                <h3>{cat.name}</h3>
                                <p>{cat.desc}</p>
                                <span className="category-count">{cat.count}</span>
                                <span className="category-arrow"><FiArrowRight /></span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ===== FEATURED PERFUME OF THE WEEK ===== */}
            {featured && (
                <section className="featured-section">
                    <div className="container">
                        <h2 className="section-title">✦ Perfume of the Week</h2>
                        <p className="section-subtitle">Hand-picked by our fragrance experts</p>
                        <div className="featured-card">
                            <div className="featured-image">
                                <img
                                    src={featured.images?.[0]?.url || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600'}
                                    alt={featured.name}
                                />
                                <div className="featured-image-overlay"></div>
                            </div>
                            <div className="featured-info">
                                <span className="featured-label">★ Editor's Choice</span>
                                <h3>{featured.name}</h3>
                                <p className="featured-brand">{featured.brand}</p>
                                <p className="featured-desc">{featured.description}</p>
                                <div className="featured-details">
                                    <span className="detail-tag">{featured.fragranceType}</span>
                                    <span className="detail-tag">{featured.gender}</span>
                                    <span className="detail-tag">{featured.volume}</span>
                                </div>
                                <div className="featured-meta">
                                    <div>
                                        <span className="featured-price">₹{(featured.discountPrice || featured.price)?.toLocaleString()}</span>
                                        {featured.discountPrice && featured.discountPrice < featured.price && (
                                            <span className="price-original">₹{featured.price.toLocaleString()}</span>
                                        )}
                                    </div>
                                    <div className="featured-rating">
                                        <FiStar style={{ fill: 'var(--accent-gold)', color: 'var(--accent-gold)' }} />
                                        <span>{featured.ratings?.toFixed(1)}</span>
                                        <span className="text-muted">({featured.numReviews} reviews)</span>
                                    </div>
                                </div>
                                <Link to={`/products/${featured._id}`} className="btn btn-primary btn-lg">
                                    Shop Now <FiArrowRight />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ===== TOP RATED ===== */}
            <section className="top-products container">
                <h2 className="section-title">Top Rated Fragrances</h2>
                <p className="section-subtitle">Loved by thousands of fragrance enthusiasts</p>
                {loading ? (
                    <div className="spinner-wrapper"><div className="spinner"></div></div>
                ) : (
                    <div className="products-grid">
                        {topProducts.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                )}
                <div className="section-cta">
                    <Link to="/products" className="btn btn-secondary btn-lg">
                        View All 30+ Perfumes <FiArrowRight />
                    </Link>
                </div>
            </section>

            {/* ===== NEW ARRIVALS ===== */}
            {newArrivals.length > 0 && (
                <section className="new-arrivals container">
                    <h2 className="section-title">New Arrivals</h2>
                    <p className="section-subtitle">Fresh additions to our luxury collection</p>
                    <div className="products-grid">
                        {newArrivals.map((product) => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                </section>
            )}

            {/* ===== GENDER SHOP ===== */}
            <section className="gender-section container">
                <h2 className="section-title">Shop by Gender</h2>
                <div className="gender-grid">
                    <Link to="/products?gender=Men" className="gender-card gender-men">
                        <div className="gender-overlay"></div>
                        <div className="gender-content">
                            <h3>For Him</h3>
                            <p>Bold, woody & sophisticated</p>
                            <span className="btn btn-secondary btn-sm">Explore <FiArrowRight /></span>
                        </div>
                    </Link>
                    <Link to="/products?gender=Women" className="gender-card gender-women">
                        <div className="gender-overlay"></div>
                        <div className="gender-content">
                            <h3>For Her</h3>
                            <p>Elegant, floral & enchanting</p>
                            <span className="btn btn-secondary btn-sm">Explore <FiArrowRight /></span>
                        </div>
                    </Link>
                    <Link to="/products?gender=Unisex" className="gender-card gender-unisex">
                        <div className="gender-overlay"></div>
                        <div className="gender-content">
                            <h3>Unisex</h3>
                            <p>Modern & boundary-breaking</p>
                            <span className="btn btn-secondary btn-sm">Explore <FiArrowRight /></span>
                        </div>
                    </Link>
                </div>
            </section>

            {/* ===== PROMO BANNER ===== */}
            <section className="promo-banner">
                <div className="container promo-content">
                    <FiGift className="promo-icon" />
                    <div>
                        <h3>Use Code <span className="gold-text">WELCOME20</span> for 20% Off</h3>
                        <p>Valid on orders above ₹1,000. First-time buyers only!</p>
                    </div>
                    <Link to="/products" className="btn btn-primary">Shop Now</Link>
                </div>
            </section>

            {/* ===== USP STRIP ===== */}
            <section className="usp-section container">
                <div className="usp-grid">
                    <div className="usp-item">
                        <div className="usp-icon-wrapper"><FiDroplet /></div>
                        <h4>100% Authentic</h4>
                        <p>Guaranteed genuine products from authorized dealers</p>
                    </div>
                    <div className="usp-item">
                        <div className="usp-icon-wrapper"><FiTruck /></div>
                        <h4>Free Shipping</h4>
                        <p>Complimentary delivery on orders above ₹999</p>
                    </div>
                    <div className="usp-item">
                        <div className="usp-icon-wrapper"><FiShield /></div>
                        <h4>Secure Payment</h4>
                        <p>Your transactions are 100% safe and encrypted</p>
                    </div>
                    <div className="usp-item">
                        <div className="usp-icon-wrapper"><FiStar /></div>
                        <h4>Premium Quality</h4>
                        <p>Handpicked luxury brands from around the world</p>
                    </div>
                </div>
            </section>
        </div>
    );
}
