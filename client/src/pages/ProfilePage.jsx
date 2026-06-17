import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { User, Key, History, Edit, AlertCircle, CheckCircle } from 'lucide-react';

const ProfilePage = () => {
  const { user, updateProfileState } = useContext(AuthContext);
  const navigate = useNavigate();

  // Active Profile Details
  const [profileData, setProfileData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  
  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Messages
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    const fetchProfileAndOrders = async () => {
      setLoading(true);
      try {
        // Fetch user profile stats
        const profileRes = await api.get('/users/profile');
        setProfileData(profileRes.data.data);
        setUsername(profileRes.data.data.username);
        setEmail(profileRes.data.data.email);

        // Fetch user orders
        const ordersRes = await api.get('/orders');
        setOrders(ordersRes.data.data || []);
      } catch (err) {
        console.error('Failed to load profile data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndOrders();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setUpdatingProfile(true);

    if (!username.trim() || !email.trim()) {
      setProfileError('Username and email are required.');
      setUpdatingProfile(false);
      return;
    }

    try {
      const res = await api.put('/users/profile', { username: username.trim(), email: email.trim() });
      setProfileSuccess('Profile updated successfully!');
      
      // Update local storage and AuthContext state
      updateProfileState({ username: res.data.data.username, email: res.data.data.email });
      setProfileData(prev => ({ ...prev, username: res.data.data.username, email: res.data.data.email }));
    } catch (err) {
      console.error('Error updating profile:', err);
      setProfileError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    setUpdatingPassword(true);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All fields are required.');
      setUpdatingPassword(false);
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      setUpdatingPassword(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      setUpdatingPassword(false);
      return;
    }

    try {
      await api.put('/users/password', { currentPassword, newPassword });
      setPasswordSuccess('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error('Error changing password:', err);
      setPasswordError(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      <h1 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-heading)' }}>
        My Account
      </h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '30px',
        /* Responsive layout columns */
        lg: '1fr 350px'
      }}>
        
        {/* Left Column: Profile edit and Password Change */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Form 1: Edit Profile details */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <User size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 600 }}>Profile Details</h2>
            </div>

            {profileSuccess && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', background: 'var(--success-light)', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '15px', fontSize: '0.85rem' }}>
                <CheckCircle size={16} />
                {profileSuccess}
              </div>
            )}

            {profileError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--error)', background: 'var(--error-light)', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '15px', fontSize: '0.85rem' }}>
                <AlertCircle size={16} />
                {profileError}
              </div>
            )}

            <form onSubmit={handleUpdateProfile}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="username">Username</label>
                  <input
                    id="username"
                    type="text"
                    className="form-input"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Total orders placed: <strong>{profileData?.orderCount || 0}</strong>
                </span>
                <button type="submit" disabled={updatingProfile} className="btn btn-primary btn-sm">
                  <Edit size={14} />
                  {updatingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>

          {/* Form 2: Change password details */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <Key size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 600 }}>Change Password</h2>
            </div>

            {passwordSuccess && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', background: 'var(--success-light)', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '15px', fontSize: '0.85rem' }}>
                <CheckCircle size={16} />
                {passwordSuccess}
              </div>
            )}

            {passwordError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--error)', background: 'var(--error-light)', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '15px', fontSize: '0.85rem' }}>
                <AlertCircle size={16} />
                {passwordError}
              </div>
            )}

            <form onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label" htmlFor="currentPassword">Current Password</label>
                <input
                  id="currentPassword"
                  type="password"
                  placeholder="••••••••"
                  className="form-input"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="newPassword">New Password</label>
                  <input
                    id="newPassword"
                    type="password"
                    placeholder="••••••••"
                    className="form-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    className="form-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={updatingPassword} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                Update Password
              </button>
            </form>
          </div>

        </div>

        {/* Right Column: Order History list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <History size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 600 }}>Order History</h2>
            </div>

            {orders.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '550px', overflowY: 'auto' }}>
                {orders.map((ord) => (
                  <div
                    key={ord.orderId}
                    onClick={() => navigate(`/order/${ord.orderId}`)}
                    className="glass-card"
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-secondary)',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
                    onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{ord.orderId}</span>
                      <span className={`badge ${ord.status === 'delivered' ? 'badge-success' : ord.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
                        {ord.status}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <span>{new Date(ord.createdAt).toLocaleDateString()}</span>
                      <strong style={{ color: 'var(--text-primary)' }}>${ord.totalAmount.toFixed(2)}</strong>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '30px 10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No orders placed yet.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

export default ProfilePage;
