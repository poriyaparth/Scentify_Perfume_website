import { useState, useEffect } from 'react';
import { getMyOrders } from '../api';
import { FiPackage, FiChevronDown, FiChevronUp, FiDownload, FiCheckCircle, FiCircle, FiTruck, FiBox, FiMapPin, FiClock } from 'react-icons/fi';
import { generatePDFInvoice } from '../utils/invoiceGenerator';
import './Orders.css';

const statusColor = {
    Processing: 'badge-warning',
    Confirmed: 'badge-info',
    Shipped: 'badge-info',
    'Out for Delivery': 'badge-info',
    Delivered: 'badge-success',
    Cancelled: 'badge-danger',
};

const TRACKING_STEPS = [
    { key: 'Processing', label: 'Order Placed', icon: <FiBox />, desc: 'Your order has been placed successfully' },
    { key: 'Confirmed', label: 'Order Confirmed', icon: <FiCheckCircle />, desc: 'Seller has confirmed your order' },
    { key: 'Shipped', label: 'Dispatched', icon: <FiTruck />, desc: 'Your package is on its way' },
    { key: 'Out for Delivery', label: 'Out for Delivery', icon: <FiMapPin />, desc: 'Package is with the delivery agent' },
    { key: 'Delivered', label: 'Delivered', icon: <FiCheckCircle />, desc: 'Package delivered successfully' },
];

function getStepIndex(status) {
    if (status === 'Cancelled') return -1;
    const idx = TRACKING_STEPS.findIndex(s => s.key === status);
    return idx >= 0 ? idx : 0;
}

function getExpectedDelivery(createdAt, status) {
    if (status === 'Delivered' || status === 'Cancelled') return null;
    const date = new Date(createdAt);
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
}



export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(null);

    useEffect(() => {
        getMyOrders()
            .then((res) => setOrders(res.data.orders))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="page-wrapper spinner-wrapper"><div className="spinner"></div></div>;

    return (
        <div className="orders-page page-wrapper">
            <div className="container">
                <h1 className="section-title">My Orders</h1>

                {orders.length === 0 ? (
                    <div className="empty-state">
                        <FiPackage />
                        <h3>No orders yet</h3>
                        <p>Your order history will appear here</p>
                    </div>
                ) : (
                    <div className="orders-list">
                        {orders.map((order) => {
                            const isOpen = expanded === order._id;
                            const stepIdx = getStepIndex(order.status);
                            const expectedDelivery = getExpectedDelivery(order.createdAt, order.status);

                            return (
                                <div key={order._id} className={`order-card card ${isOpen ? 'order-expanded' : ''}`}>
                                    {/* === ORDER HEADER === */}
                                    <div className="order-header" onClick={() => setExpanded(isOpen ? null : order._id)}>
                                        <div className="order-header-left">
                                            <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                                            <span className="order-date">
                                                {new Date(order.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                        <div className="order-header-right">
                                            <span className={`badge ${statusColor[order.status]}`}>{order.status}</span>
                                            {isOpen ? <FiChevronUp /> : <FiChevronDown />}
                                        </div>
                                    </div>

                                    {/* === ORDER ITEMS PREVIEW === */}
                                    <div className="order-items">
                                        {order.orderItems.map((item, i) => (
                                            <div key={i} className="order-item">
                                                <img src={item.image || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=100'} alt={item.name} />
                                                <div>
                                                    <p className="order-item-name">{item.name}</p>
                                                    <p className="order-item-meta">Qty: {item.quantity} · ₹{item.price?.toLocaleString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* === EXPECTED DELIVERY === */}
                                    {expectedDelivery && (
                                        <div className="expected-delivery">
                                            <FiClock />
                                            <span>Expected Delivery: <strong>{expectedDelivery}</strong></span>
                                        </div>
                                    )}

                                    {/* === ORDER FOOTER === */}
                                    <div className="order-footer">
                                        <span>Payment: {order.paymentMethod}</span>
                                        <span className="order-total">Total: ₹{order.totalPrice?.toLocaleString()}</span>
                                    </div>

                                    {/* === EXPANDED DETAILS === */}
                                    {isOpen && (
                                        <div className="order-details">
                                            {/* TRACKING TIMELINE */}
                                            <div className="tracking-section">
                                                <h3>Order Tracking</h3>
                                                {order.status === 'Cancelled' ? (
                                                    <div className="tracking-cancelled">
                                                        <span className="badge badge-danger">Order Cancelled</span>
                                                        <p>This order has been cancelled. If you paid online, your refund will be processed within 5-7 business days.</p>
                                                    </div>
                                                ) : (
                                                    <div className="tracking-timeline">
                                                        {TRACKING_STEPS.map((step, i) => {
                                                            const isCompleted = i <= stepIdx;
                                                            const isCurrent = i === stepIdx;
                                                            return (
                                                                <div key={step.key} className={`tracking-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                                                                    <div className="tracking-dot">
                                                                        {isCompleted ? <FiCheckCircle /> : <FiCircle />}
                                                                    </div>
                                                                    <div className="tracking-line"></div>
                                                                    <div className="tracking-info">
                                                                        <strong>{step.label}</strong>
                                                                        <small>{step.desc}</small>
                                                                        {isCurrent && (
                                                                            <span className="tracking-current-badge">Current</span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>

                                            {/* SHIPPING ADDRESS */}
                                            <div className="shipping-detail">
                                                <h3>Shipping Address</h3>
                                                <p>
                                                    {order.shippingAddress?.street}, {order.shippingAddress?.city},<br />
                                                    {order.shippingAddress?.state} - {order.shippingAddress?.zipCode}, {order.shippingAddress?.country}
                                                </p>
                                            </div>

                                            {/* PRICE BREAKDOWN */}
                                            <div className="price-breakdown">
                                                <h3>Price Details</h3>
                                                <div className="breakdown-row"><span>Subtotal</span><span>₹{order.itemsPrice?.toLocaleString() || order.totalPrice?.toLocaleString()}</span></div>
                                                <div className="breakdown-row"><span>Shipping</span><span>{order.shippingPrice === 0 ? 'FREE' : `₹${order.shippingPrice?.toLocaleString()}`}</span></div>
                                                {order.discountAmount > 0 && (
                                                    <div className="breakdown-row discount"><span>Discount ({order.couponApplied})</span><span>-₹{order.discountAmount?.toLocaleString()}</span></div>
                                                )}
                                                <div className="breakdown-row total"><span>Total</span><span>₹{order.totalPrice?.toLocaleString()}</span></div>
                                            </div>

                                            {/* ACTIONS */}
                                            <div className="order-actions">
                                                <button className="btn btn-secondary btn-sm" onClick={() => generatePDFInvoice(order)}>
                                                    <FiDownload /> Download Invoice
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
