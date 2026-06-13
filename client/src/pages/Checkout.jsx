import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder, validateCoupon } from '../api';
import { FiTag, FiCheck, FiSmartphone, FiCreditCard, FiGlobe, FiTruck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Checkout.css';

export default function Checkout() {
    const { cartItems, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [couponApplied, setCouponApplied] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [address, setAddress] = useState({
        street: '', city: '', state: '', zipCode: '', country: 'India',
    });

    const shippingPrice = cartTotal > 999 ? 0 : 99;
    const finalTotal = cartTotal + shippingPrice - discount;

    const handleCoupon = async () => {
        if (!couponCode.trim()) return;
        try {
            const res = await validateCoupon({ code: couponCode, orderAmount: cartTotal });
            setDiscount(res.data.discount);
            setCouponApplied(couponCode.toUpperCase());
            toast.success(`Coupon applied! You save ₹${res.data.discount}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Invalid coupon');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (cartItems.length === 0) return toast.error('Cart is empty');

        setLoading(true);
        try {
            const orderItems = cartItems.map((item) => ({
                product: item._id,
                name: item.name,
                image: item.images?.[0]?.url || '',
                price: item.discountPrice || item.price,
                quantity: item.quantity,
            }));

            await createOrder({
                orderItems,
                shippingAddress: address,
                paymentMethod,
                couponApplied,
                discountAmount: discount,
            });

            clearCart();
            toast.success('Order placed successfully! 🎉');
            navigate('/orders');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to place order');
        }
        setLoading(false);
    };

    return (
        <div className="checkout-page page-wrapper">
            <div className="container">
                <h1 className="section-title">Checkout</h1>
                <form className="checkout-layout" onSubmit={handleSubmit}>
                    <div className="checkout-form">
                        <div className="checkout-section card">
                            <h2>Shipping Address</h2>
                            <div className="form-group">
                                <label>Street Address</label>
                                <input type="text" className="form-control" required placeholder="123 Main Street"
                                    value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>City</label>
                                    <input type="text" className="form-control" required placeholder="Mumbai"
                                        value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>State</label>
                                    <input type="text" className="form-control" required placeholder="Maharashtra"
                                        value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>ZIP Code</label>
                                    <input type="text" className="form-control" required placeholder="400001"
                                        value={address.zipCode} onChange={(e) => setAddress({ ...address, zipCode: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Country</label>
                                    <input type="text" className="form-control" required
                                        value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
                                </div>
                            </div>
                        </div>

                        <div className="checkout-section card">
                            <h2>Payment Method</h2>
                            <div className="payment-options">
                                {[
                                    { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)', icon: <FiSmartphone />, desc: 'Pay instantly via UPI' },
                                    { id: 'Card', label: 'Credit / Debit Card', icon: <FiCreditCard />, desc: 'Visa, Mastercard, RuPay' },
                                    { id: 'NetBanking', label: 'Net Banking', icon: <FiGlobe />, desc: 'All major banks supported' },
                                    { id: 'COD', label: 'Cash on Delivery', icon: <FiTruck />, desc: 'Pay when you receive' },
                                ].map((method) => (
                                    <label key={method.id} className={`payment-option ${paymentMethod === method.id ? 'active' : ''}`}
                                        onClick={() => setPaymentMethod(method.id)}>
                                        <input type="radio" name="payment" checked={paymentMethod === method.id} onChange={() => setPaymentMethod(method.id)} />
                                        <span className="payment-icon">{method.icon}</span>
                                        <div className="payment-info">
                                            <strong>{method.label}</strong>
                                            <small>{method.desc}</small>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="checkout-summary card">
                        <h2>Order Summary</h2>
                        <div className="checkout-items">
                            {cartItems.map((item) => (
                                <div key={item._id} className="checkout-item">
                                    <span>{item.name} × {item.quantity}</span>
                                    <span>₹{((item.discountPrice || item.price) * item.quantity).toLocaleString()}</span>
                                </div>
                            ))}
                        </div>

                        <div className="coupon-section">
                            {!couponApplied ? (
                                <div className="coupon-input">
                                    <FiTag />
                                    <input type="text" placeholder="Coupon code" value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)} />
                                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleCoupon}>Apply</button>
                                </div>
                            ) : (
                                <div className="coupon-applied-row">
                                    <p className="coupon-applied"><FiCheck /> {couponApplied} applied — ₹{discount} off</p>
                                    <button type="button" className="btn btn-danger btn-sm" onClick={() => { setCouponApplied(''); setDiscount(0); setCouponCode(''); toast.success('Coupon removed'); }}>Remove</button>
                                </div>
                            )}
                        </div>

                        <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal.toLocaleString()}</span></div>
                        <div className="summary-row"><span>Shipping</span><span>{shippingPrice === 0 ? 'FREE' : `₹${shippingPrice}`}</span></div>
                        {discount > 0 && <div className="summary-row discount"><span>Discount</span><span>−₹{discount.toLocaleString()}</span></div>}
                        <div className="summary-row total"><span>Total</span><span>₹{finalTotal.toLocaleString()}</span></div>

                        <button className="btn btn-primary btn-lg checkout-btn" type="submit" disabled={loading} id="place-order-btn">
                            {loading ? 'Placing Order...' : 'Place Order'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
