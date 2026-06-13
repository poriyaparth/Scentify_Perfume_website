import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiSend, FiDroplet, FiHeart, FiGlobe, FiAward, FiUsers, FiTruck, FiShield, FiStar } from 'react-icons/fi';
import { useState } from 'react';
import toast from 'react-hot-toast';

/* ======================================
   ABOUT US
   ====================================== */
export function AboutUs() {
    return (
        <div className="static-page page-wrapper">
            <div className="container">
                <div className="static-hero">
                    <span className="static-badge">✦ Our Story</span>
                    <h1>About Scentify</h1>
                    <p>Born from a passion for luxury fragrances, Scentify curates the world's finest perfumes for the discerning connoisseur.</p>
                </div>

                <div className="about-grid">
                    <div className="about-card card">
                        <FiDroplet className="about-icon" />
                        <h3>Our Mission</h3>
                        <p>To make luxury fragrances accessible to everyone. We believe that scent is the most intimate form of self-expression, and everyone deserves to find their signature fragrance.</p>
                    </div>
                    <div className="about-card card">
                        <FiGlobe className="about-icon" />
                        <h3>Global Sourcing</h3>
                        <p>We partner with perfumers across France, Italy, Arabia, and India to bring you an unmatched collection of authentic, premium fragrances from around the world.</p>
                    </div>
                    <div className="about-card card">
                        <FiAward className="about-icon" />
                        <h3>Quality Promise</h3>
                        <p>Every bottle sold on Scentify is 100% authentic, sourced directly from licensed distributors. We guarantee the quality and freshness of every product.</p>
                    </div>
                    <div className="about-card card">
                        <FiHeart className="about-icon" />
                        <h3>Customer First</h3>
                        <p>With over 10,000 happy customers and a 4.8-star average rating, we pride ourselves on exceptional service, fast delivery, and hassle-free returns.</p>
                    </div>
                </div>

                <div className="about-story card">
                    <h2>Our Journey</h2>
                    <div className="timeline">
                        <div className="timeline-item">
                            <span className="timeline-year">2022</span>
                            <h4>The Beginning</h4>
                            <p>Founded with a vision to revolutionize the online fragrance experience in India.</p>
                        </div>
                        <div className="timeline-item">
                            <span className="timeline-year">2023</span>
                            <h4>Growing Collection</h4>
                            <p>Expanded to 100+ premium fragrances across 20 international brands.</p>
                        </div>
                        <div className="timeline-item">
                            <span className="timeline-year">2024</span>
                            <h4>Scentify Exclusive</h4>
                            <p>Launched our own luxury fragrance line — Scentify Exclusive.</p>
                        </div>
                        <div className="timeline-item">
                            <span className="timeline-year">2025</span>
                            <h4>10,000+ Customers</h4>
                            <p>Crossed 10,000 happy customers with 4.8-star average rating.</p>
                        </div>
                    </div>
                </div>

                <div className="static-cta">
                    <h2>Ready to Find Your Signature Scent?</h2>
                    <Link to="/products" className="btn btn-primary btn-lg">Explore Collection</Link>
                </div>
            </div>
        </div>
    );
}

/* ======================================
   CONTACT US
   ====================================== */
export function ContactUs() {
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        toast.success('Message sent! We\'ll get back to you within 24 hours.');
        setForm({ name: '', email: '', subject: '', message: '' });
    };

    return (
        <div className="static-page page-wrapper">
            <div className="container">
                <div className="static-hero">
                    <span className="static-badge">✦ Get in Touch</span>
                    <h1>Contact Us</h1>
                    <p>Have a question? We're here to help. Reach out and our team will respond within 24 hours.</p>
                </div>

                <div className="contact-grid">
                    <form className="contact-form card" onSubmit={handleSubmit}>
                        <h3>Send Us a Message</h3>
                        <div className="form-group">
                            <label>Your Name</label>
                            <input type="text" className="form-control" required placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input type="email" className="form-control" required placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Subject</label>
                            <input type="text" className="form-control" required placeholder="Order inquiry, product question..." value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label>Message</label>
                            <textarea className="form-control" rows={5} required placeholder="Tell us how we can help..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                        </div>
                        <button className="btn btn-primary btn-lg" type="submit"><FiSend /> Send Message</button>
                    </form>

                    <div className="contact-info">
                        <div className="contact-card card">
                            <FiMail className="contact-icon" />
                            <h4>Email</h4>
                            <p>support@scentify.com</p>
                            <p>orders@scentify.com</p>
                        </div>
                        <div className="contact-card card">
                            <FiPhone className="contact-icon" />
                            <h4>Phone</h4>
                            <p>+91 98765 43210</p>
                            <p>Mon–Sat, 10AM–7PM IST</p>
                        </div>
                        <div className="contact-card card">
                            <FiMapPin className="contact-icon" />
                            <h4>Address</h4>
                            <p>Scentify HQ</p>
                            <p>Mumbai, Maharashtra, India</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ======================================
   FAQs
   ====================================== */
export function FAQs() {
    const [openIndex, setOpenIndex] = useState(null);
    const faqs = [
        { q: 'Are all perfumes on Scentify authentic?', a: 'Yes, 100%. We source all our products directly from authorized distributors and brands. Every perfume comes with its original packaging and batch code verification.' },
        { q: 'How long does delivery take?', a: 'We deliver within 3-5 business days across India. Metro cities typically receive orders within 2-3 days. Express delivery (1-2 days) is available for select locations.' },
        { q: 'Can I return or exchange a perfume?', a: 'Yes! We accept returns within 7 days of delivery for sealed, unused products. If you received a damaged or wrong product, we offer free replacement or full refund.' },
        { q: 'How do I apply a coupon code?', a: 'During checkout, you\'ll see a "Coupon Code" field. Enter your code and click "Apply." The discount will be reflected in your order total. Try WELCOME20 for 20% off your first order!' },
        { q: 'Do you offer Cash on Delivery?', a: 'Yes! We currently support Cash on Delivery (COD) for all orders across India. Online payment gateway integration is coming soon.' },
        { q: 'How do I choose the right fragrance?', a: 'Use our filters to browse by fragrance type (Woody, Fresh, Floral, Oriental) and gender. Each product page has detailed scent descriptions and our smart recommendation system suggests similar perfumes you might enjoy.' },
        { q: 'What are the fragrance types?', a: 'Woody – warm, earthy tones like cedarwood and sandalwood. Fresh – clean, citrus, and aquatic notes. Floral – romantic rose, jasmine, and lily. Oriental – rich oud, saffron, and spicy notes.' },
        { q: 'Is free shipping available?', a: 'Yes! We offer free shipping on all orders above ₹999. Orders below ₹999 have a flat shipping fee of ₹99.' },
    ];

    return (
        <div className="static-page page-wrapper">
            <div className="container">
                <div className="static-hero">
                    <span className="static-badge">✦ Help Center</span>
                    <h1>Frequently Asked Questions</h1>
                    <p>Everything you need to know about shopping on Scentify</p>
                </div>

                <div className="faq-list">
                    {faqs.map((faq, i) => (
                        <div key={i} className={`faq-item card ${openIndex === i ? 'open' : ''}`} onClick={() => setOpenIndex(openIndex === i ? null : i)}>
                            <div className="faq-question">
                                <h3>{faq.q}</h3>
                                <span className="faq-toggle">{openIndex === i ? '−' : '+'}</span>
                            </div>
                            {openIndex === i && <p className="faq-answer">{faq.a}</p>}
                        </div>
                    ))}
                </div>

                <div className="static-cta">
                    <h2>Still Have Questions?</h2>
                    <Link to="/contact" className="btn btn-primary btn-lg">Contact Support</Link>
                </div>
            </div>
        </div>
    );
}

/* ======================================
   SHIPPING POLICY
   ====================================== */
export function ShippingPolicy() {
    return (
        <div className="static-page page-wrapper">
            <div className="container">
                <div className="static-hero">
                    <span className="static-badge">✦ Delivery Info</span>
                    <h1>Shipping Policy</h1>
                    <p>Fast, safe, and reliable delivery across India</p>
                </div>
                <div className="policy-content card">
                    <div className="policy-highlights">
                        <div className="policy-highlight"><FiTruck /> <span>Free shipping on orders above ₹999</span></div>
                        <div className="policy-highlight"><FiShield /> <span>Secure, tamper-proof packaging</span></div>
                        <div className="policy-highlight"><FiStar /> <span>3-5 business days delivery</span></div>
                    </div>
                    <h2>Delivery Timelines</h2>
                    <table className="policy-table"><thead><tr><th>Location</th><th>Standard</th><th>Express</th></tr></thead><tbody>
                        <tr><td>Metro Cities (Mumbai, Delhi, Bangalore, etc.)</td><td>2-3 days</td><td>1-2 days</td></tr>
                        <tr><td>Tier-2 Cities</td><td>3-5 days</td><td>2-3 days</td></tr>
                        <tr><td>Other Locations</td><td>5-7 days</td><td>3-5 days</td></tr>
                    </tbody></table>
                    <h2>Shipping Charges</h2>
                    <ul><li>Orders above ₹999: <strong>FREE shipping</strong></li><li>Orders below ₹999: Flat ₹99 shipping fee</li><li>Express delivery: Additional ₹149</li></ul>
                    <h2>Packaging</h2>
                    <p>All perfumes are carefully packaged in bubble wrap and sturdy corrugated boxes to prevent damage during transit. Fragile items are marked accordingly.</p>
                    <h2>Tracking</h2>
                    <p>Once shipped, you'll receive a tracking link via email and SMS. You can also track your order in the <Link to="/orders">Orders</Link> section of your account.</p>
                </div>
            </div>
        </div>
    );
}

/* ======================================
   RETURNS & EXCHANGE
   ====================================== */
export function ReturnsExchange() {
    return (
        <div className="static-page page-wrapper">
            <div className="container">
                <div className="static-hero">
                    <span className="static-badge">✦ Easy Returns</span>
                    <h1>Returns & Exchange Policy</h1>
                    <p>Hassle-free returns within 7 days</p>
                </div>
                <div className="policy-content card">
                    <h2>Return Eligibility</h2>
                    <ul><li>Returns accepted within <strong>7 days</strong> of delivery</li><li>Product must be <strong>sealed and unused</strong> with original packaging</li><li>Damaged or wrong products: <strong>Free replacement</strong> or full refund</li><li>Opened/used products cannot be returned (hygiene reasons)</li></ul>
                    <h2>How to Initiate a Return</h2>
                    <ol><li>Go to <Link to="/orders">My Orders</Link></li><li>Find the order you want to return</li><li>Contact us at <strong>support@scentify.com</strong> with your order ID</li><li>We'll arrange a pickup within 2-3 business days</li></ol>
                    <h2>Refund Timeline</h2>
                    <table className="policy-table"><thead><tr><th>Payment Method</th><th>Refund Time</th></tr></thead><tbody>
                        <tr><td>Online Payment</td><td>5-7 business days</td></tr>
                        <tr><td>Cash on Delivery</td><td>Bank transfer within 7-10 days</td></tr>
                    </tbody></table>
                    <h2>Exchanges</h2>
                    <p>Want a different fragrance? We offer free exchanges for sealed products. Contact our support team with your preference and we'll handle the rest.</p>
                </div>
            </div>
        </div>
    );
}

/* ======================================
   PRIVACY POLICY
   ====================================== */
export function PrivacyPolicy() {
    return (
        <div className="static-page page-wrapper">
            <div className="container">
                <div className="static-hero">
                    <span className="static-badge">✦ Your Privacy</span>
                    <h1>Privacy Policy</h1>
                    <p>Last updated: February 2026</p>
                </div>
                <div className="policy-content card">
                    <h2>Information We Collect</h2>
                    <p>We collect information you provide when creating an account, placing orders, or contacting us, including: name, email, phone number, shipping address, and payment details.</p>
                    <h2>How We Use Your Information</h2>
                    <ul><li>Process and deliver your orders</li><li>Send order confirmations and shipping updates</li><li>Improve our products and services</li><li>Personalize your shopping experience (recommendations)</li><li>Prevent fraud and ensure security</li></ul>
                    <h2>Data Protection</h2>
                    <p>We use industry-standard encryption (JWT, bcrypt) to protect your account credentials. Payment information is processed securely and never stored on our servers.</p>
                    <h2>Cookies</h2>
                    <p>We use local storage to maintain your login session, cart items, and theme preferences. No third-party tracking cookies are used.</p>
                    <h2>Your Rights</h2>
                    <ul><li>Access and update your personal information via your <Link to="/profile">Profile</Link></li><li>Delete your account by contacting support@scentify.com</li><li>Opt out of promotional communications</li></ul>
                    <h2>Contact</h2>
                    <p>For privacy-related inquiries, email us at <strong>privacy@scentify.com</strong></p>
                </div>
            </div>
        </div>
    );
}

/* ======================================
   TERMS OF SERVICE
   ====================================== */
export function TermsOfService() {
    return (
        <div className="static-page page-wrapper">
            <div className="container">
                <div className="static-hero">
                    <span className="static-badge">✦ Legal</span>
                    <h1>Terms of Service</h1>
                    <p>Last updated: February 2026</p>
                </div>
                <div className="policy-content card">
                    <h2>Acceptance of Terms</h2>
                    <p>By using Scentify, you agree to these Terms of Service. If you disagree, please do not use our platform.</p>
                    <h2>Account Responsibility</h2>
                    <ul><li>You must provide accurate information during registration</li><li>You are responsible for maintaining account security</li><li>One account per person; no sharing of credentials</li><li>You must be 18+ to make purchases</li></ul>
                    <h2>Products & Pricing</h2>
                    <ul><li>All prices are in Indian Rupees (₹) and inclusive of applicable taxes</li><li>Prices are subject to change without notice</li><li>We reserve the right to limit order quantities</li><li>Product images are representative; actual appearance may vary slightly</li></ul>
                    <h2>Orders & Payment</h2>
                    <p>Placing an order constitutes an offer to purchase. We reserve the right to accept or decline orders. Payment is due at the time of order (or on delivery for COD).</p>
                    <h2>Intellectual Property</h2>
                    <p>All content on Scentify (logos, images, text, design) is our intellectual property and may not be reproduced without permission.</p>
                    <h2>Limitation of Liability</h2>
                    <p>Scentify is not liable for indirect damages arising from the use of our platform or products. Our maximum liability is limited to the purchase price of the product.</p>
                    <h2>Contact</h2>
                    <p>For questions about these terms, contact <strong>legal@scentify.com</strong></p>
                </div>
            </div>
        </div>
    );
}
