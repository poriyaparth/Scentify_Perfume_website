import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getAIRecommendations } from '../api';
import { FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Recommend.css';

export default function Recommend() {
    const [preferences, setPreferences] = useState({
        gender: '',
        ageGroup: '',
        occasion: '',
        mood: '',
        season: '',
        budget: '',
        fragranceType: '',
    });

    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);

    const handleChange = (e) => {
        setPreferences({ ...preferences, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!preferences.gender || !preferences.occasion || !preferences.mood || !preferences.season || !preferences.budget) {
            return toast.error('Please fill in all required fields');
        }

        setLoading(true);
        setResults(null);
        try {
            const res = await getAIRecommendations(preferences);
            setResults(res.data);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong. Try again!');
        }
        setLoading(false);
    };

    const handleRetry = () => {
        setResults(null);
    };

    return (
        <div className="recommend-page page-wrapper">
            {/* Hero */}
            <div className="recommend-hero">
                <div className="recommend-hero-icon">✨</div>
                <h1>AI <span>Perfume Advisor</span></h1>
                <p>Tell us your preferences and our AI will curate the perfect fragrances just for you</p>
            </div>

            {/* Show form or results */}
            {!results && !loading && (
                <form className="preference-form" onSubmit={handleSubmit}>
                    <div className="pref-grid">
                        <div className="pref-field">
                            <label>Gender *</label>
                            <select name="gender" value={preferences.gender} onChange={handleChange} required>
                                <option value="">Select gender</option>
                                <option value="Men">Men</option>
                                <option value="Women">Women</option>
                                <option value="Unisex">Unisex</option>
                            </select>
                        </div>

                        <div className="pref-field">
                            <label>Age Group</label>
                            <select name="ageGroup" value={preferences.ageGroup} onChange={handleChange}>
                                <option value="">Select age group</option>
                                <option value="18-25">18 – 25</option>
                                <option value="26-35">26 – 35</option>
                                <option value="36-45">36 – 45</option>
                                <option value="46+">46+</option>
                            </select>
                        </div>

                        <div className="pref-field">
                            <label>Occasion *</label>
                            <select name="occasion" value={preferences.occasion} onChange={handleChange} required>
                                <option value="">Select occasion</option>
                                <option value="Daily Wear">Daily Wear</option>
                                <option value="Office">Office / Business</option>
                                <option value="Date Night">Date Night</option>
                                <option value="Party">Party</option>
                                <option value="Wedding">Wedding</option>
                                <option value="Formal">Formal Event</option>
                                <option value="Casual">Casual Outing</option>
                                <option value="Sport">Sport / Gym</option>
                                <option value="Travel">Travel</option>
                            </select>
                        </div>

                        <div className="pref-field">
                            <label>Mood *</label>
                            <select name="mood" value={preferences.mood} onChange={handleChange} required>
                                <option value="">How do you want to feel?</option>
                                <option value="Confident">Confident & Bold</option>
                                <option value="Romantic">Romantic & Sensual</option>
                                <option value="Calm">Calm & Relaxed</option>
                                <option value="Energetic">Energetic & Fresh</option>
                                <option value="Mysterious">Mysterious & Alluring</option>
                                <option value="Elegant">Elegant & Sophisticated</option>
                                <option value="Playful">Playful & Fun</option>
                                <option value="Warm">Warm & Cozy</option>
                            </select>
                        </div>

                        <div className="pref-field">
                            <label>Season *</label>
                            <select name="season" value={preferences.season} onChange={handleChange} required>
                                <option value="">Select season</option>
                                <option value="Summer">Summer</option>
                                <option value="Winter">Winter</option>
                                <option value="Spring">Spring</option>
                                <option value="Autumn">Autumn</option>
                                <option value="All Season">All Season</option>
                            </select>
                        </div>

                        <div className="pref-field">
                            <label>Budget *</label>
                            <select name="budget" value={preferences.budget} onChange={handleChange} required>
                                <option value="">Select budget range</option>
                                <option value="Under 2000">Under ₹2,000</option>
                                <option value="2000-4000">₹2,000 – ₹4,000</option>
                                <option value="4000-7000">₹4,000 – ₹7,000</option>
                                <option value="Above 7000">Above ₹7,000</option>
                            </select>
                        </div>

                        <div className="pref-field full-width">
                            <label>Preferred Fragrance Family</label>
                            <select name="fragranceType" value={preferences.fragranceType} onChange={handleChange}>
                                <option value="">No preference</option>
                                <option value="Woody">Woody – Earthy, warm, grounding</option>
                                <option value="Fresh">Fresh – Clean, citrus, aquatic</option>
                                <option value="Floral">Floral – Romantic, feminine, garden</option>
                                <option value="Oriental">Oriental – Spicy, exotic, warm</option>
                            </select>
                        </div>

                        <div className="pref-submit">
                            <button className="btn btn-primary btn-lg" type="submit">
                                ✨ Get AI Recommendations
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* Loading State */}
            {loading && (
                <div className="ai-loading">
                    <div className="ai-loading-icon">🧠</div>
                    <h3>Our AI is thinking...</h3>
                    <p>Analyzing your preferences to find the perfect scents</p>
                    <div className="ai-loading-dots">
                        <span>●</span>
                        <span>●</span>
                        <span>●</span>
                    </div>
                </div>
            )}

            {/* Results */}
            {results && (
                <div className="ai-results">
                    <div className="results-header">
                        <h2>Your <span>Personalized</span> Picks</h2>
                        <button className="btn btn-secondary btn-sm" onClick={handleRetry}>
                            ✨ Try Again
                        </button>
                    </div>

                    {results.recommendations && results.recommendations.length > 0 && (
                        <div className="ai-product-grid">
                            {results.recommendations.map((product) => (
                                <Link
                                    to={`/products/${product._id}`}
                                    className="ai-product-card"
                                    key={product._id}
                                >
                                    {/* AI Reason Banner */}
                                    {product.aiReason && (
                                        <div className="ai-reason-banner">
                                            <span className="ai-reason-icon">🤖</span>
                                            <p>{product.aiReason}</p>
                                        </div>
                                    )}

                                    {/* Product Image */}
                                    <div className="ai-product-image">
                                        <img
                                            src={product.images?.[0]?.url}
                                            alt={product.name}
                                            loading="lazy"
                                        />
                                        {product.discountPrice > 0 && product.discountPrice < product.price && (
                                            <span className="ai-product-badge">
                                                -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                                            </span>
                                        )}
                                    </div>

                                    {/* Product Info */}
                                    <div className="ai-product-info">
                                        <span className="ai-product-brand">{product.brand}</span>
                                        <h3 className="ai-product-name">{product.name}</h3>
                                        <div className="ai-product-tags">
                                            <span className="ai-product-tag">{product.fragranceType}</span>
                                            <span className="ai-product-tag">{product.volume}</span>
                                            <span className="ai-product-tag">{product.gender}</span>
                                        </div>
                                        <div className="ai-product-footer">
                                            <div className="ai-product-price">
                                                <span className="ai-price-current">
                                                    ₹{(product.discountPrice > 0 && product.discountPrice < product.price ? product.discountPrice : product.price).toLocaleString()}
                                                </span>
                                                {product.discountPrice > 0 && product.discountPrice < product.price && (
                                                    <span className="ai-price-old">₹{product.price.toLocaleString()}</span>
                                                )}
                                            </div>
                                            <div className="ai-product-rating">
                                                <FiStar className="ai-star" />
                                                <span>{product.ratings}</span>
                                                <span className="ai-review-count">({product.numReviews})</span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
