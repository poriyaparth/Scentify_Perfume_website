import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { FiShoppingCart, FiHeart, FiUser, FiSun, FiMoon, FiMenu, FiX, FiLogOut, FiPackage, FiGrid } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import scentifyLogo from '../assets/scentify-logo.png';
import './Navbar.css';

export default function Navbar() {
    const { user, logout, isAdmin } = useAuth();
    const { cartCount } = useCart();
    const { darkMode, toggleTheme } = useTheme();
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        logout();
        navigate('/login');
        setMobileOpen(false);
    };

    return (
        <nav className="navbar">
            <div className="navbar-inner container">
                <Link to="/" className="navbar-brand">
                    <span className="navbar-logo-shell">
                        <img src={scentifyLogo} alt="Scentify" className="navbar-logo" />
                    </span>
                </Link>

                <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
                    {!isAdmin && (
                        <>
                            <Link to="/products" onClick={() => setMobileOpen(false)}>Shop</Link>
                            <Link to="/recommend" onClick={() => setMobileOpen(false)}>✨ AI Picks</Link>
                        </>
                    )}
                    {user && !isAdmin && (
                        <>
                            <Link to="/wishlist" onClick={() => setMobileOpen(false)}>
                                <FiHeart /> Wishlist
                            </Link>
                            <Link to="/orders" onClick={() => setMobileOpen(false)}>
                                <FiPackage /> Orders
                            </Link>
                        </>
                    )}
                    {isAdmin && (
                        <Link to="/admin" className="admin-link" onClick={() => setMobileOpen(false)}>
                            <FiGrid /> Admin Dashboard
                        </Link>
                    )}
                </div>

                <div className="navbar-actions">
                    <button className="icon-btn theme-toggle" onClick={toggleTheme} title="Toggle theme" id="theme-toggle">
                        {darkMode ? <FiSun /> : <FiMoon />}
                    </button>

                    {!isAdmin && (
                        <Link to="/cart" className="icon-btn cart-btn" id="cart-btn">
                            <FiShoppingCart />
                            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                        </Link>
                    )}

                    {user ? (
                        <div className="user-menu">
                            <Link to="/profile" className="icon-btn" id="profile-btn"><FiUser /></Link>
                            <button className="icon-btn" onClick={handleLogout} title="Logout" id="logout-btn"><FiLogOut /></button>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm navbar-auth-btn" id="login-btn">Sign In</Link>
                    )}

                    <button className="icon-btn mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} id="mobile-menu-toggle">
                        {mobileOpen ? <FiX /> : <FiMenu />}
                    </button>
                </div>
            </div>
        </nav>
    );
}
