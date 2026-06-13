import { useState, useEffect } from 'react';
import { getWishlist, removeFromWishlist as removeApi } from '../api';
import { useCart } from '../context/CartContext';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import './Wishlist.css';

export default function Wishlist() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        getWishlist()
            .then((res) => setItems(res.data.wishlist.products || []))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const handleRemove = async (id) => {
        try {
            await removeApi(id);
            setItems((prev) => prev.filter((p) => p._id !== id));
            toast.success('Removed from wishlist');
        } catch {
            toast.error('Failed to remove');
        }
    };

    if (loading) return <div className="page-wrapper spinner-wrapper"><div className="spinner"></div></div>;

    return (
        <div className="wishlist-page page-wrapper">
            <div className="container">
                <h1 className="section-title">My Wishlist</h1>
                {items.length === 0 ? (
                    <div className="empty-state">
                        <FiHeart />
                        <h3>Your wishlist is empty</h3>
                        <p>Save your favorite perfumes here</p>
                        <Link to="/products" className="btn btn-primary">Browse Collection</Link>
                    </div>
                ) : (
                    <div className="wishlist-grid">
                        {items.map((item) => (
                            <div key={item._id} className="wishlist-card card">
                                <Link to={`/products/${item._id}`} className="wishlist-image">
                                    <img src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400'} alt={item.name} />
                                </Link>
                                <div className="wishlist-info">
                                    <p className="wishlist-brand">{item.brand}</p>
                                    <Link to={`/products/${item._id}`}><h3>{item.name}</h3></Link>
                                    <p className="wishlist-price">₹{(item.discountPrice || item.price)?.toLocaleString()}</p>
                                    <div className="wishlist-actions">
                                        <button className="btn btn-primary btn-sm" onClick={() => addToCart(item)} disabled={item.stock === 0}>
                                            <FiShoppingCart /> {item.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                                        </button>
                                        <button className="btn btn-danger btn-sm" onClick={() => handleRemove(item._id)}>
                                            <FiTrash2 />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
