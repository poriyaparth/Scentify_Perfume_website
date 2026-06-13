import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook } from 'react-icons/fi';
import scentifyLogo from '../assets/scentify-logo.png';
import './Footer.css';

export default function Footer() {
    return (
        <footer className="footer">
            <div className="container footer-grid">
                <div className="footer-brand">
                    <div className="footer-logo-shell">
                        <img src={scentifyLogo} alt="Scentify" className="footer-logo" />
                    </div>
                    <p>Discover the essence of luxury. Premium perfumes curated for the discerning fragrance connoisseur.</p>
                    <div className="footer-socials">
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FiInstagram /></a>
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter"><FiTwitter /></a>
                        <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FiFacebook /></a>
                    </div>
                </div>
                <div className="footer-col">
                    <h4>Shop</h4>
                    <Link to="/products?gender=Men">Men</Link>
                    <Link to="/products?gender=Women">Women</Link>
                    <Link to="/products?gender=Unisex">Unisex</Link>
                    <Link to="/products">All Perfumes</Link>
                </div>
                <div className="footer-col">
                    <h4>Fragrance</h4>
                    <Link to="/products?fragranceType=Woody">Woody</Link>
                    <Link to="/products?fragranceType=Fresh">Fresh</Link>
                    <Link to="/products?fragranceType=Floral">Floral</Link>
                    <Link to="/products?fragranceType=Oriental">Oriental</Link>
                </div>
                <div className="footer-col">
                    <h4>Support</h4>
                    <Link to="/contact">Contact Us</Link>
                    <Link to="/faq">FAQs</Link>
                    <Link to="/shipping">Shipping Policy</Link>
                    <Link to="/returns">Returns & Exchange</Link>
                </div>
                <div className="footer-col">
                    <h4>Company</h4>
                    <Link to="/about">About Us</Link>
                    <Link to="/privacy">Privacy Policy</Link>
                    <Link to="/terms">Terms of Service</Link>
                </div>
            </div>
            <div className="footer-bottom container">
                <p>&copy; {new Date().getFullYear()} Scentify. All rights reserved.</p>
            </div>
        </footer>
    );
}
