import { useState, useEffect } from 'react';
import { Link, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import {
    adminGetStats, adminGetUsers, adminGetAllOrders, adminUpdateOrderStatus,
    adminCreateProduct, adminUpdateProduct, adminDeleteProduct, adminSetFeatured,
    adminGetCoupons, adminCreateCoupon, adminUpdateCoupon, adminDeleteCoupon, adminToggleBlockUser,
    getProducts, uploadImage,
} from '../api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    FiGrid, FiPackage, FiUsers, FiTag, FiShoppingBag, FiPlus, FiEdit, FiTrash2,
    FiStar, FiTrendingUp, FiDollarSign, FiAlertTriangle, FiLogOut, FiArrowLeft,
    FiSlash, FiCheckCircle, FiXCircle, FiSun, FiMoon, FiSearch
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import scentifyLogo from '../assets/scentify-logo.png';
import './Admin.css';

// ===================== DASHBOARD =====================
function Dashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        adminGetStats().then((res) => setStats(res.data.stats)).catch(() => {}).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="admin-loader"><div className="spinner"></div></div>;
    if (!stats) return <p className="admin-error">Failed to load stats</p>;

    const statusMap = {};
    stats.statusCounts?.forEach((s) => { statusMap[s._id] = s.count; });

    return (
        <div className="admin-dashboard">
            {/* Stat Cards */}
            <div className="stats-row">
                <div className="stat-card stat-revenue">
                    <div className="stat-icon-wrap"><FiDollarSign /></div>
                    <div className="stat-data">
                        <span className="stat-value">₹{stats.totalRevenue?.toLocaleString()}</span>
                        <span className="stat-label">Total Revenue</span>
                    </div>
                </div>
                <div className="stat-card stat-orders">
                    <div className="stat-icon-wrap"><FiShoppingBag /></div>
                    <div className="stat-data">
                        <span className="stat-value">{stats.totalOrders}</span>
                        <span className="stat-label">Total Orders</span>
                    </div>
                </div>
                <div className="stat-card stat-products">
                    <div className="stat-icon-wrap"><FiPackage /></div>
                    <div className="stat-data">
                        <span className="stat-value">{stats.totalProducts}</span>
                        <span className="stat-label">Products</span>
                    </div>
                </div>
                <div className="stat-card stat-users">
                    <div className="stat-icon-wrap"><FiUsers /></div>
                    <div className="stat-data">
                        <span className="stat-value">{stats.totalUsers}</span>
                        <span className="stat-label">Registered Users</span>
                    </div>
                </div>
            </div>

            {/* Order Status Overview */}
            <div className="admin-grid-2">
                <div className="admin-card">
                    <h3 className="admin-card-title"><FiShoppingBag /> Order Status</h3>
                    <div className="order-status-grid">
                        <div className="os-item os-processing">
                            <span className="os-count">{statusMap['Processing'] || 0}</span>
                            <span className="os-label">Processing</span>
                        </div>
                        <div className="os-item os-shipped">
                            <span className="os-count">{statusMap['Shipped'] || 0}</span>
                            <span className="os-label">Shipped</span>
                        </div>
                        <div className="os-item os-delivered">
                            <span className="os-count">{statusMap['Delivered'] || 0}</span>
                            <span className="os-label">Delivered</span>
                        </div>
                        <div className="os-item os-cancelled">
                            <span className="os-count">{statusMap['Cancelled'] || 0}</span>
                            <span className="os-label">Cancelled</span>
                        </div>
                    </div>
                </div>

                <div className="admin-card">
                    <h3 className="admin-card-title"><FiTrendingUp /> Monthly Revenue</h3>
                    <div className="chart-bars">
                        {stats.monthlyRevenue?.map((m) => (
                            <div key={m._id} className="chart-bar-item">
                                <div className="chart-bar" style={{ height: `${Math.max(24, (m.revenue / (stats.totalRevenue || 1)) * 180)}px` }}>
                                    <span className="chart-value">₹{(m.revenue / 1000).toFixed(1)}k</span>
                                </div>
                                <span className="chart-label">{m._id.slice(5)}</span>
                            </div>
                        ))}
                        {(!stats.monthlyRevenue || stats.monthlyRevenue.length === 0) && (
                            <p className="text-muted" style={{ padding: '30px', textAlign: 'center' }}>No revenue data yet</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Low Stock */}
            <div className="admin-card">
                <h3 className="admin-card-title"><FiAlertTriangle /> Low Stock Alert</h3>
                {stats.lowStock?.length === 0 ? (
                    <p className="text-muted" style={{ padding: '16px' }}>All products well stocked ✅</p>
                ) : (
                    <div className="low-stock-list">
                        {stats.lowStock?.map((p) => (
                            <div key={p._id} className="low-stock-item">
                                <span>{p.name} <small>({p.brand})</small></span>
                                <span className={`badge ${p.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                                    {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

// ===================== PRODUCTS =====================
function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [form, setForm] = useState({
        name: '', brand: '', description: '', price: '', discountPrice: '', gender: 'Unisex',
        fragranceType: 'Fresh', volume: '100ml', stock: '', images: [],
    });

    useEffect(() => { loadProducts(); }, []);

    const loadProducts = () => {
        setLoading(true);
        getProducts({ limit: 100 }).then((res) => setProducts(res.data.products)).catch(() => {}).finally(() => setLoading(false));
    };

    const resetForm = () => {
        setForm({ name: '', brand: '', description: '', price: '', discountPrice: '', gender: 'Unisex', fragranceType: 'Fresh', volume: '100ml', stock: '', images: [] });
        setEditProduct(null);
        setShowForm(false);
    };

    const handleEdit = (p) => {
        setForm({
            name: p.name, brand: p.brand, description: p.description, price: p.price,
            discountPrice: p.discountPrice || '', gender: p.gender, fragranceType: p.fragranceType,
            volume: p.volume, stock: p.stock, images: p.images || [],
        });
        setEditProduct(p);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = { ...form, price: Number(form.price), stock: Number(form.stock), discountPrice: form.discountPrice ? Number(form.discountPrice) : 0 };
            if (editProduct) {
                await adminUpdateProduct(editProduct._id, data);
                toast.success('Product updated');
            } else {
                if (data.images.length === 0) data.images = [{ url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800', publicId: 'default' }];
                await adminCreateProduct(data);
                toast.success('Product created');
            }
            resetForm();
            loadProducts();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this product?')) return;
        try { await adminDeleteProduct(id); toast.success('Deleted'); loadProducts(); } catch { toast.error('Failed'); }
    };

    const handleFeatured = async (id) => {
        try { await adminSetFeatured(id); toast.success('Featured updated'); loadProducts(); } catch { toast.error('Failed'); }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const formData = new FormData();
        formData.append('image', file);
        try {
            const res = await uploadImage(formData);
            setForm((prev) => ({ ...prev, images: [res.data.image, ...prev.images] }));
            toast.success(editProduct ? 'Image uploaded. Click Update to save it.' : 'Image uploaded. Click Create to save it.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed');
        } finally {
            e.target.value = '';
        }
    };

    const normalizedSearch = searchTerm.trim().toLowerCase();
    const filteredProducts = products.filter((product) => {
        if (!normalizedSearch) return true;

        const searchableText = [
            product.name,
            product.brand,
            product.gender,
            product.fragranceType,
            product.volume,
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedSearch);
    });

    if (loading) return <div className="admin-loader"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="admin-toolbar">
                <h2>📦 Products <span className="count-badge">{filteredProducts.length}{normalizedSearch ? ` / ${products.length}` : ''}</span></h2>
                <button className="btn btn-primary btn-sm" onClick={() => { resetForm(); setShowForm(true); }}>
                    <FiPlus /> Add Product
                </button>
            </div>
            <div className="admin-search-row">
                <label className="admin-search">
                    <FiSearch />
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by product name, brand, gender, fragrance, or volume"
                    />
                </label>
            </div>

            {showForm && (
                <form className="admin-form" onSubmit={handleSubmit}>
                    <h3>{editProduct ? '✏️ Edit Product' : '➕ New Product'}</h3>
                    <div className="form-row">
                        <div className="form-group"><label>Name</label><input className="form-control" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                        <div className="form-group"><label>Brand</label><input className="form-control" required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
                    </div>
                    <div className="form-group"><label>Description</label><textarea className="form-control" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                    <div className="form-row">
                        <div className="form-group"><label>Price (₹)</label><input type="number" className="form-control" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
                        <div className="form-group"><label>Discount Price (₹)</label><input type="number" className="form-control" value={form.discountPrice} onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} /></div>
                        <div className="form-group"><label>Stock</label><input type="number" className="form-control" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Gender</label>
                            <select className="form-control" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                                <option>Men</option><option>Women</option><option>Unisex</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Fragrance Type</label>
                            <select className="form-control" value={form.fragranceType} onChange={(e) => setForm({ ...form, fragranceType: e.target.value })}>
                                <option>Woody</option><option>Fresh</option><option>Floral</option><option>Oriental</option>
                            </select>
                        </div>
                        <div className="form-group"><label>Volume</label><input className="form-control" value={form.volume} onChange={(e) => setForm({ ...form, volume: e.target.value })} /></div>
                    </div>
                    <div className="form-group">
                        <label>Product Image</label>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="form-control" />
                        <small className="text-muted">Uploading sends the file to Cloudinary. Click {editProduct ? 'Update' : 'Create'} to save it on the product.</small>
                        {form.images.length > 0 && <div className="image-preview">{form.images.map((img, i) => <img key={i} src={img.url} alt="" />)}</div>}
                    </div>
                    <div className="form-actions">
                        <button className="btn btn-primary" type="submit">{editProduct ? 'Update' : 'Create'}</button>
                        <button className="btn btn-ghost" type="button" onClick={resetForm}>Cancel</button>
                    </div>
                </form>
            )}

            <div className="admin-table-wrapper">
                <table className="admin-table">
                    <thead>
                        <tr><th>Product</th><th>Brand</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map((p) => (
                            <tr key={p._id}>
                                <td className="product-cell">
                                    <img src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=100'} alt="" />
                                    <div>
                                        <strong>{p.name}</strong>
                                        <small>{p.gender} · {p.fragranceType}</small>
                                    </div>
                                </td>
                                <td>{p.brand}</td>
                                <td>₹{p.price?.toLocaleString()}{p.discountPrice ? <><br /><small className="text-green">₹{p.discountPrice?.toLocaleString()}</small></> : null}</td>
                                <td><span className={`badge ${p.stock === 0 ? 'badge-danger' : p.stock <= 5 ? 'badge-warning' : 'badge-success'}`}>{p.stock}</span></td>
                                <td>⭐ {p.ratings?.toFixed(1)} ({p.numReviews})</td>
                                <td className="actions-cell">
                                    <button className="icon-btn" onClick={() => handleFeatured(p._id)} title="Set Featured"><FiStar /></button>
                                    <button className="icon-btn" onClick={() => handleEdit(p)} title="Edit"><FiEdit /></button>
                                    <button className="icon-btn danger" onClick={() => handleDelete(p._id)} title="Delete"><FiTrash2 /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredProducts.length === 0 && <p className="empty-msg">No products match your search</p>}
            </div>
        </div>
    );
}

// ===================== ORDERS =====================
function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        adminGetAllOrders().then((res) => setOrders(res.data.orders)).catch(() => {}).finally(() => setLoading(false));
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await adminUpdateOrderStatus(id, { status });
            setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status } : o));
            toast.success(`Order ${status}`);
        } catch { toast.error('Failed'); }
    };

    if (loading) return <div className="admin-loader"><div className="spinner"></div></div>;

    const statusColor = { Processing: 'badge-warning', Shipped: 'badge-info', Delivered: 'badge-success', Cancelled: 'badge-danger' };
    const getReturnCheck = (order) => {
        if (order.status !== 'Delivered') {
            return { label: 'Not eligible yet', tone: 'badge-info', note: 'Return starts after delivery' };
        }

        if (!order.deliveredAt) {
            return { label: 'Check delivery date', tone: 'badge-warning', note: 'Delivered, but date is missing' };
        }

        const deliveredDate = new Date(order.deliveredAt);
        const returnDeadline = new Date(deliveredDate);
        returnDeadline.setDate(returnDeadline.getDate() + 7);

        if (new Date() <= returnDeadline) {
            return {
                label: 'Return window open',
                tone: 'badge-warning',
                note: `Until ${returnDeadline.toLocaleDateString('en-IN')}`,
            };
        }

        return { label: 'Return window closed', tone: 'badge-danger', note: 'Past 7-day policy' };
    };

    const normalizedSearch = searchTerm.trim().toLowerCase();
    const filteredOrders = orders.filter((order) => {
        if (!normalizedSearch) return true;

        const searchableText = [
            order._id,
            order.status,
            order.user?.name,
            order.user?.email,
            `${order.orderItems?.length || 0} items`,
            ...(order.orderItems || []).map((item) => item.name),
            order.totalPrice,
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedSearch);
    });

    return (
        <div>
            <div className="admin-toolbar">
                <h2>🧾 Orders <span className="count-badge">{filteredOrders.length}{normalizedSearch ? ` / ${orders.length}` : ''}</span></h2>
            </div>
            <div className="admin-search-row">
                <label className="admin-search">
                    <FiSearch />
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by order ID, customer name, email, or status"
                    />
                </label>
            </div>
            <div className="admin-table-wrapper">
                <table className="admin-table">
                    <thead><tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Return Check</th><th>Update</th></tr></thead>
                    <tbody>
                        {filteredOrders.map((o) => (
                            <tr key={o._id}>
                                <td className="order-id">#{o._id.slice(-8).toUpperCase()}</td>
                                <td>{o.user?.name}<br /><small className="text-muted">{o.user?.email}</small></td>
                                <td className="order-items-cell">
                                    <div className="order-items-count">{o.orderItems?.length} items</div>
                                    <div className="order-items-list-admin">
                                        {(o.orderItems || []).map((item, index) => (
                                            <div key={`${o._id}-${index}`} className="order-item-line-admin">
                                                <span className="order-item-name-admin">{item.name}</span>
                                                <span className="order-item-meta-admin">Qty: {item.quantity}</span>
                                            </div>
                                        ))}
                                    </div>
                                </td>
                                <td className="text-green">₹{o.totalPrice?.toLocaleString()}</td>
                                <td><span className={`badge ${statusColor[o.status]}`}>{o.status}</span></td>
                                <td className="order-date-cell">
                                    <strong>{new Date(o.createdAt).toLocaleDateString('en-IN')}</strong>
                                    {o.deliveredAt && <small className="text-muted">Delivered {new Date(o.deliveredAt).toLocaleDateString('en-IN')}</small>}
                                </td>
                                <td>
                                    <div className="return-check-cell">
                                        <span className={`badge ${getReturnCheck(o).tone}`}>{getReturnCheck(o).label}</span>
                                        <small className="text-muted">{getReturnCheck(o).note}</small>
                                    </div>
                                </td>
                                <td>
                                    <select className="form-control status-select" value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)}>
                                        <option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredOrders.length === 0 && <p className="empty-msg">{orders.length === 0 ? 'No orders yet' : 'No orders match your search'}</p>}
            </div>
        </div>
    );
}

// ===================== USERS =====================
function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        adminGetUsers().then((res) => setUsers(res.data.users)).catch(() => {}).finally(() => setLoading(false));
    }, []);

    const handleToggleBlock = async (id) => {
        try {
            const res = await adminToggleBlockUser(id);
            setUsers((prev) => prev.map((u) => u._id === id ? { ...u, isBlocked: res.data.user.isBlocked } : u));
            toast.success(res.data.message);
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    if (loading) return <div className="admin-loader"><div className="spinner"></div></div>;

    const normalizedSearch = searchTerm.trim().toLowerCase();
    const filteredUsers = users.filter((user) => {
        if (!normalizedSearch) return true;

        const statusLabel = user.isBlocked ? 'blocked' : 'active';
        const searchableText = [
            user.name,
            user.email,
            user.role,
            statusLabel,
        ].filter(Boolean).join(' ').toLowerCase();

        return searchableText.includes(normalizedSearch);
    });

    return (
        <div>
            <div className="admin-toolbar">
                <h2>👥 Users <span className="count-badge">{filteredUsers.length}{normalizedSearch ? ` / ${users.length}` : ''}</span></h2>
            </div>
            <div className="admin-search-row">
                <label className="admin-search">
                    <FiSearch />
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search by user name, email, role, or status"
                    />
                </label>
            </div>
            <div className="admin-table-wrapper">
                <table className="admin-table">
                    <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Action</th></tr></thead>
                    <tbody>
                        {filteredUsers.map((u) => (
                            <tr key={u._id} className={u.isBlocked ? 'row-blocked' : ''}>
                                <td><strong>{u.name}</strong></td>
                                <td>{u.email}</td>
                                <td><span className={`badge ${u.role === 'admin' ? 'badge-gold' : 'badge-info'}`}>{u.role}</span></td>
                                <td>
                                    {u.isBlocked ? (
                                        <span className="badge badge-danger"><FiXCircle /> Blocked</span>
                                    ) : (
                                        <span className="badge badge-success"><FiCheckCircle /> Active</span>
                                    )}
                                </td>
                                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                <td>
                                    {u.role !== 'admin' && (
                                        <button
                                            className={`btn btn-sm ${u.isBlocked ? 'btn-success-outline' : 'btn-danger-outline'}`}
                                            onClick={() => handleToggleBlock(u._id)}
                                        >
                                            {u.isBlocked ? <><FiCheckCircle /> Unblock</> : <><FiSlash /> Block</>}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredUsers.length === 0 && <p className="empty-msg">{users.length === 0 ? 'No users yet' : 'No users match your search'}</p>}
            </div>
        </div>
    );
}

// ===================== COUPONS =====================
function AdminCoupons() {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editCoupon, setEditCoupon] = useState(null);
    const [form, setForm] = useState({ code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '', maxUses: 100, expiryDate: '' });

    useEffect(() => { loadCoupons(); }, []);

    const loadCoupons = () => {
        setLoading(true);
        adminGetCoupons().then((res) => setCoupons(res.data.coupons)).catch(() => {}).finally(() => setLoading(false));
    };

    const resetForm = () => {
        setForm({ code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '', maxUses: 100, expiryDate: '' });
        setEditCoupon(null);
        setShowForm(false);
    };

    const formatDateForInput = (value) => {
        const date = new Date(value);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleEdit = (coupon) => {
        setForm({
            code: coupon.code,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            minOrderAmount: coupon.minOrderAmount,
            maxUses: coupon.maxUses,
            expiryDate: formatDateForInput(coupon.expiryDate),
        });
        setEditCoupon(coupon);
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...form,
                discountValue: Number(form.discountValue),
                minOrderAmount: Number(form.minOrderAmount),
                maxUses: Number(form.maxUses),
            };

            if (editCoupon) {
                await adminUpdateCoupon(editCoupon._id, payload);
                toast.success('Coupon updated');
            } else {
                await adminCreateCoupon(payload);
                toast.success('Coupon created');
            }
            resetForm();
            loadCoupons();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this coupon?')) return;
        try { await adminDeleteCoupon(id); toast.success('Deleted'); loadCoupons(); } catch { toast.error('Failed'); }
    };

    if (loading) return <div className="admin-loader"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="admin-toolbar">
                <h2>🏷️ Coupons <span className="count-badge">{coupons.length}</span></h2>
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                        if (showForm && !editCoupon) {
                            resetForm();
                            return;
                        }
                        setEditCoupon(null);
                        setForm({ code: '', discountType: 'percentage', discountValue: '', minOrderAmount: '', maxUses: 100, expiryDate: '' });
                        setShowForm(true);
                    }}
                >
                    <FiPlus /> Add Coupon
                </button>
            </div>
            {showForm && (
                <form className="admin-form" onSubmit={handleSubmit}>
                    <h3>{editCoupon ? '✏️ Edit Coupon' : '➕ New Coupon'}</h3>
                    <div className="form-row">
                        <div className="form-group"><label>Code</label><input className="form-control" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></div>
                        <div className="form-group">
                            <label>Type</label>
                            <select className="form-control" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })}>
                                <option value="percentage">Percentage (%)</option><option value="fixed">Fixed (₹)</option>
                            </select>
                        </div>
                        <div className="form-group"><label>Value</label><input type="number" className="form-control" required value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} /></div>
                    </div>
                    <div className="form-row">
                        <div className="form-group"><label>Min Order (₹)</label><input type="number" className="form-control" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} /></div>
                        <div className="form-group"><label>Max Uses</label><input type="number" className="form-control" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} /></div>
                        <div className="form-group"><label>Expiry Date</label><input type="date" className="form-control" required value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></div>
                    </div>
                    <div className="form-actions">
                        <button className="btn btn-primary" type="submit">{editCoupon ? 'Update Coupon' : 'Create Coupon'}</button>
                        <button className="btn btn-ghost" type="button" onClick={resetForm}>Cancel</button>
                    </div>
                </form>
            )}
            <div className="admin-table-wrapper">
                <table className="admin-table">
                    <thead><tr><th>Code</th><th>Discount</th><th>Min Order</th><th>Usage</th><th>Expires</th><th>Action</th></tr></thead>
                    <tbody>
                        {coupons.map((c) => (
                            <tr key={c._id}>
                                <td><strong className="coupon-code">{c.code}</strong></td>
                                <td>{c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}</td>
                                <td>₹{c.minOrderAmount}</td>
                                <td>{c.usedCount}/{c.maxUses}</td>
                                <td className={new Date(c.expiryDate) < new Date() ? 'text-danger' : ''}>{new Date(c.expiryDate).toLocaleDateString()}</td>
                                <td className="actions-cell">
                                    <button className="icon-btn" onClick={() => handleEdit(c)} title="Edit"><FiEdit /></button>
                                    <button className="icon-btn danger" onClick={() => handleDelete(c._id)} title="Delete"><FiTrash2 /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {coupons.length === 0 && <p className="empty-msg">No coupons created yet</p>}
            </div>
        </div>
    );
}

// ===================== MAIN ADMIN LAYOUT =====================
export default function Admin() {
    const { user, logout } = useAuth();
    const { darkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="admin-shell">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="sidebar-brand">
                    <div className="sidebar-brand-logo-shell">
                        <img src={scentifyLogo} alt="Scentify" className="sidebar-brand-logo" />
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <NavLink to="/admin" end className={({ isActive }) => isActive ? 'active' : ''}><FiGrid /> Dashboard</NavLink>
                    <NavLink to="/admin/products" className={({ isActive }) => isActive ? 'active' : ''}><FiPackage /> Products</NavLink>
                    <NavLink to="/admin/orders" className={({ isActive }) => isActive ? 'active' : ''}><FiShoppingBag /> Orders</NavLink>
                    <NavLink to="/admin/users" className={({ isActive }) => isActive ? 'active' : ''}><FiUsers /> Users</NavLink>
                    <NavLink to="/admin/coupons" className={({ isActive }) => isActive ? 'active' : ''}><FiTag /> Coupons</NavLink>
                </nav>

                <div className="sidebar-footer">
                    <Link to="/" className="sidebar-back"><FiArrowLeft /> Back to Store</Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="admin-main">
                {/* Top Header */}
                <header className="admin-header">
                    <div className="admin-header-left">
                        <h1 className="admin-title">Admin Dashboard</h1>
                    </div>
                    <div className="admin-header-right">
                        <button className="admin-theme-toggle" onClick={toggleTheme} title="Toggle Theme">
                            {darkMode ? <FiSun /> : <FiMoon />}
                        </button>
                        <div className="admin-user-info">
                            <span className="admin-user-name">{user?.name}</span>
                            <span className="admin-user-role">Administrator</span>
                        </div>
                        <button className="btn btn-ghost btn-sm" onClick={handleLogout}><FiLogOut /> Logout</button>
                    </div>
                </header>

                {/* Page Content */}
                <div className="admin-content">
                    <Routes>
                        <Route index element={<Dashboard />} />
                        <Route path="products" element={<AdminProducts />} />
                        <Route path="orders" element={<AdminOrders />} />
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="coupons" element={<AdminCoupons />} />
                    </Routes>
                </div>
            </div>
        </div>
    );
}
