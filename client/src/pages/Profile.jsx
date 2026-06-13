import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api';
import { FiUser, FiMail, FiPhone, FiMapPin, FiSave } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './Profile.css';

export default function Profile() {
    const { user, setUser } = useAuth();
    const [form, setForm] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        address: {
            street: user?.address?.street || '',
            city: user?.address?.city || '',
            state: user?.address?.state || '',
            zipCode: user?.address?.zipCode || '',
            country: user?.address?.country || '',
        },
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await updateProfile(form);
            setUser(res.data.user);
            toast.success('Profile updated!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        }
        setLoading(false);
    };

    return (
        <div className="profile-page page-wrapper">
            <div className="container">
                <h1 className="section-title">My Profile</h1>
                <div className="profile-layout">
                    <div className="profile-sidebar card">
                        <div className="profile-avatar">
                            <FiUser />
                        </div>
                        <h3>{user?.name}</h3>
                        <p><FiMail /> {user?.email}</p>
                        <span className={`badge ${user?.role === 'admin' ? 'badge-gold' : 'badge-info'}`}>{user?.role}</span>
                    </div>

                    <form className="profile-form card" onSubmit={handleSubmit}>
                        <h2>Edit Details</h2>
                        <div className="form-group">
                            <label><FiUser /> Full Name</label>
                            <input type="text" className="form-control" value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label><FiPhone /> Phone</label>
                            <input type="text" className="form-control" placeholder="+91 9876543210" value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                        </div>
                        <h3><FiMapPin /> Address</h3>
                        <div className="form-group">
                            <label>Street</label>
                            <input type="text" className="form-control" value={form.address.street}
                                onChange={(e) => setForm({ ...form, address: { ...form.address, street: e.target.value } })} />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>City</label>
                                <input type="text" className="form-control" value={form.address.city}
                                    onChange={(e) => setForm({ ...form, address: { ...form.address, city: e.target.value } })} />
                            </div>
                            <div className="form-group">
                                <label>State</label>
                                <input type="text" className="form-control" value={form.address.state}
                                    onChange={(e) => setForm({ ...form, address: { ...form.address, state: e.target.value } })} />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>ZIP Code</label>
                                <input type="text" className="form-control" value={form.address.zipCode}
                                    onChange={(e) => setForm({ ...form, address: { ...form.address, zipCode: e.target.value } })} />
                            </div>
                            <div className="form-group">
                                <label>Country</label>
                                <input type="text" className="form-control" value={form.address.country}
                                    onChange={(e) => setForm({ ...form, address: { ...form.address, country: e.target.value } })} />
                            </div>
                        </div>
                        <button className="btn btn-primary" type="submit" disabled={loading}>
                            <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
