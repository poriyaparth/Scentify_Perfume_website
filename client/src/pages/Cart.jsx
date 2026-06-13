import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import './Cart.css';

export default function Cart() {
    const { cartItems, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();

    if (cartItems.length === 0) {
        return (
            <div className="cart-page page-wrapper">
                <div className="container">
                    <div className="empty-state">
                        <FiShoppingBag />
                        <h3>Your cart is empty</h3>
                        <p>Discover our exquisite collection of fragrances</p>
                        <Link to="/products" className="btn btn-primary">Shop Now</Link>
                    </div>
                </div>
            </div>
        );
    }

    const shippingPrice = cartTotal > 999 ? 0 : 99;

    return (
        <div className="cart-page page-wrapper">
            <div className="container">
                <h1 className="section-title">Shopping Cart</h1>
                <div className="cart-layout">
                    <div className="cart-items">
                        {cartItems.map((item) => {
                            const imageUrl = item.images?.[0]?.url || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=200';
                            const price = item.discountPrice || item.price;
                            return (
                                <div className="cart-item card" key={item._id}>
                                    <img src={imageUrl} alt={item.name} className="cart-item-image" />
                                    <div className="cart-item-info">
                                        <Link to={`/products/${item._id}`}><h3>{item.name}</h3></Link>
                                        <p className="cart-item-brand">{item.brand}</p>
                                        <p className="cart-item-price">₹{price?.toLocaleString()}</p>
                                    </div>
                                    <div className="cart-item-controls">
                                        <div className="quantity-selector">
                                            <button onClick={() => updateQuantity(item._id, item.quantity - 1)} disabled={item.quantity <= 1}><FiMinus /></button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item._id, item.quantity + 1)} disabled={item.quantity >= item.stock}><FiPlus /></button>
                                        </div>
                                        <p className="cart-item-subtotal">₹{(price * item.quantity).toLocaleString()}</p>
                                        <button className="remove-btn" onClick={() => removeFromCart(item._id)}><FiTrash2 /></button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="cart-summary card">
                        <h3>Order Summary</h3>
                        <div className="summary-row">
                            <span>Items ({cartCount})</span>
                            <span>₹{cartTotal.toLocaleString()}</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping</span>
                            <span>{shippingPrice === 0 ? <span className="text-success">FREE</span> : `₹${shippingPrice}`}</span>
                        </div>
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>₹{(cartTotal + shippingPrice).toLocaleString()}</span>
                        </div>
                        <Link to="/checkout" className="btn btn-primary btn-lg checkout-btn" id="proceed-checkout">
                            Proceed to Checkout <FiArrowRight />
                        </Link>
                        {cartTotal < 1000 && (
                            <p className="free-shipping-hint">Add ₹{(1000 - cartTotal).toLocaleString()} more for free shipping!</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
