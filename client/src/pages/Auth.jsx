import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { googleAuth, loginUser, registerUser, forgotPassword, resetPassword } from '../api';
import { useAuth } from '../context/AuthContext';
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiMail, FiUser } from 'react-icons/fi';
import scentifyLogo from '../assets/scentify-logo.png';
import toast from 'react-hot-toast';
import './Auth.css';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
const googleScriptSrc = 'https://accounts.google.com/gsi/client';

function loadGoogleScript() {
    if (window.google?.accounts?.id) return Promise.resolve(window.google);

    const existingScript = document.querySelector(`script[src="${googleScriptSrc}"]`);
    if (existingScript) {
        return new Promise((resolve, reject) => {
            existingScript.addEventListener('load', () => resolve(window.google), { once: true });
            existingScript.addEventListener('error', reject, { once: true });
        });
    }

    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = googleScriptSrc;
        script.async = true;
        script.defer = true;
        script.onload = () => resolve(window.google);
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

function GoogleSignInOption({ mode, onCredential, loading }) {
    const buttonRef = useRef(null);

    useEffect(() => {
        let cancelled = false;

        if (!googleClientId || !buttonRef.current) return undefined;

        loadGoogleScript()
            .then((google) => {
                if (cancelled || !google?.accounts?.id || !buttonRef.current) return;

                google.accounts.id.initialize({
                    client_id: googleClientId,
                    callback: ({ credential }) => {
                        if (credential) onCredential(credential);
                    },
                    ux_mode: 'popup',
                    context: mode === 'register' ? 'signup' : 'signin',
                });

                buttonRef.current.innerHTML = '';
                google.accounts.id.renderButton(buttonRef.current, {
                    type: 'standard',
                    theme: 'outline',
                    shape: 'pill',
                    text: mode === 'register' ? 'signup_with' : 'signin_with',
                    size: 'large',
                    logo_alignment: 'left',
                    width: buttonRef.current.offsetWidth || 360,
                });
            })
            .catch(() => {});

        return () => {
            cancelled = true;
        };
    }, [mode, onCredential]);

    if (!googleClientId) return null;

    return (
        <div className="auth-social-block">
            <div className="auth-divider">
                <span>or</span>
            </div>
            <div className={`google-signin-shell ${loading ? 'is-disabled' : ''}`}>
                <div ref={buttonRef} className="google-signin-button" />
            </div>
        </div>
    );
}

export function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await loginUser(form);
            login(res.data.user, res.data.token);
            toast.success('Welcome back!');
            if (res.data.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Login failed');
        }
        setLoading(false);
    };

    const handleGoogleLogin = async (credential) => {
        setGoogleLoading(true);
        try {
            const res = await googleAuth({ credential });
            login(res.data.user, res.data.token);
            toast.success('Welcome back!');
            if (res.data.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Google sign in failed');
        }
        setGoogleLoading(false);
    };

    return (
        <div className="auth-page page-wrapper">
            <div className="auth-card card">
                <div className="auth-header">
                    <div className="auth-logo-shell">
                        <img src={scentifyLogo} alt="Scentify" className="auth-logo" />
                    </div>
                    <h1>Welcome Back</h1>
                    <p>Sign in to your Scentify account</p>
                </div>
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <div className="auth-input-shell">
                            <span className="auth-input-icon"><FiMail /></span>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="Email Address"
                                required
                                id="login-email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <div className="password-input-wrapper">
                            <span className="auth-input-icon"><FiLock /></span>
                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                placeholder="Password"
                                required
                                id="login-password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                            <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                        <div style={{ textAlign: 'right', marginTop: '8px' }}>
                            <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Forgot Password?</Link>
                        </div>
                    </div>
                    <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={loading} id="login-submit">
                        {loading ? 'Signing in...' : <>Sign In <FiArrowRight /></>}
                    </button>
                </form>
                <GoogleSignInOption mode="login" onCredential={handleGoogleLogin} loading={googleLoading} />
                <p className="auth-switch">
                    Don't have an account? <Link to="/register">Create one</Link>
                </p>
            </div>
        </div>
    );
}

export function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await registerUser(form);
            login(res.data.user, res.data.token);
            toast.success('Account created!');
            navigate('/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        }
        setLoading(false);
    };

    const handleGoogleRegister = async (credential) => {
        setGoogleLoading(true);
        try {
            const res = await googleAuth({ credential });
            login(res.data.user, res.data.token);
            toast.success('Account created!');
            navigate('/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Google sign in failed');
        }
        setGoogleLoading(false);
    };

    return (
        <div className="auth-page page-wrapper">
            <div className="auth-card card">
                <div className="auth-header">
                    <div className="auth-logo-shell">
                        <img src={scentifyLogo} alt="Scentify" className="auth-logo" />
                    </div>
                    <h1>Join Scentify</h1>
                    <p>Create your account and discover luxury</p>
                </div>
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <div className="auth-input-shell">
                            <span className="auth-input-icon"><FiUser /></span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Full Name"
                                required
                                id="register-name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <div className="auth-input-shell">
                            <span className="auth-input-icon"><FiMail /></span>
                            <input
                                type="email"
                                className="form-control"
                                placeholder="Email Address"
                                required
                                id="register-email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="form-group">
                        <div className="password-input-wrapper">
                            <span className="auth-input-icon"><FiLock /></span>
                            <input
                                type={showPassword ? "text" : "password"}
                                className="form-control"
                                placeholder="Password"
                                required
                                minLength={6}
                                id="register-password"
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                            <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                    </div>
                    <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={loading} id="register-submit">
                        {loading ? 'Creating...' : <>Create Account <FiArrowRight /></>}
                    </button>
                </form>
                <GoogleSignInOption mode="register" onCredential={handleGoogleRegister} loading={googleLoading} />
                <p className="auth-switch">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}

export function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await forgotPassword({ email });
            toast.success(res.data.message || 'If the email exists, a reset link will be sent.');
            setEmail('');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        }
        setLoading(false);
    };

    return (
        <div className="auth-page page-wrapper">
            <div className="auth-card card">
                <div className="auth-header">
                    <div className="auth-logo-shell">
                        <img src={scentifyLogo} alt="Scentify" className="auth-logo" />
                    </div>
                    <h1>Reset Password</h1>
                    <p>Enter your email to receive a reset link</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" className="form-control" placeholder="you@example.com" required
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={loading}>
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </button>
                </form>
                <p className="auth-switch">
                    Remember your password? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}

export function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [form, setForm] = useState({ password: '', confirmPassword: '' });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password !== form.confirmPassword) {
            return toast.error("Passwords don't match");
        }
        setLoading(true);
        try {
            const res = await resetPassword(token, { password: form.password });
            toast.success(res.data.message || 'Password reset successful');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Token is invalid or expired');
        }
        setLoading(false);
    };

    return (
        <div className="auth-page page-wrapper">
            <div className="auth-card card">
                <div className="auth-header">
                    <div className="auth-logo-shell">
                        <img src={scentifyLogo} alt="Scentify" className="auth-logo" />
                    </div>
                    <h1>Create New Password</h1>
                    <p>Type and confirm your new password below</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>New Password</label>
                        <div className="password-input-wrapper">
                            <input type={showPassword ? "text" : "password"} className="form-control" placeholder="Min 6 characters" required minLength={6}
                                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                            <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)}>
                                {showPassword ? <FiEyeOff /> : <FiEye />}
                            </button>
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Confirm Password</label>
                        <div className="password-input-wrapper">
                            <input type={showPassword ? "text" : "password"} className="form-control" placeholder="Confirm new password" required minLength={6}
                                value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
                        </div>
                    </div>
                    <button className="btn btn-primary btn-lg auth-submit" type="submit" disabled={loading}>
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}
