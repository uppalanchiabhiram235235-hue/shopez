import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash2, ImageIcon, CheckCircle, AlertCircle } from 'lucide-react';

const AdminBanners = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Fields
  const [imageUrl, setImageUrl] = useState('');
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');

  // Messages
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    setLoading(true);
    try {
      // Banners endpoint
      const res = await api.get('/admin/banners');
      setBanners(res.data.data || []);
    } catch (err) {
      console.error('Error fetching banners:', err);
      setError('Failed to load active promotional banners.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBanner = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!imageUrl.trim()) {
      setError('Image URL is required.');
      setSubmitting(false);
      return;
    }

    // Client check for common file extensions in URLs
    const lowerUrl = imageUrl.trim().toLowerCase();
    const isFormatOk = lowerUrl.endsWith('.jpg') || lowerUrl.endsWith('.jpeg') || lowerUrl.endsWith('.png') || lowerUrl.endsWith('.webp') || lowerUrl.includes('images.unsplash.com');
    if (!isFormatOk) {
      setError('Warning: Image format should be JPEG, PNG, or WebP.');
      // Proceed anyway, let backend throw validation if strict checks fail
    }

    try {
      await api.post('/admin/banners', {
        imageUrl: imageUrl.trim(),
        title: title.trim() || undefined,
        link: link.trim() || undefined
      });
      setSuccess('Banner added successfully!');
      setImageUrl('');
      setTitle('');
      setLink('');
      fetchBanners();
    } catch (err) {
      console.error('Add banner error:', err);
      setError(err.response?.data?.error || 'Failed to upload promotional banner.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Delete this promotional banner?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/admin/banners/${id}`);
      setSuccess('Banner deleted successfully!');
      fetchBanners();
    } catch (err) {
      console.error('Delete banner error:', err);
      setError(err.response?.data?.error || 'Failed to remove banner.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Home Banner Manager</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Control promotional content slider on the shop homepage</p>
      </div>

      {success && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', background: 'var(--success-light)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {error && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--error)', background: 'var(--error-light)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.9rem' }}>
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '30px',
        /* Responsive setup split panels */
        lg: '1.2fr 1.8fr'
      }}>
        
        {/* Left Column: Form panel */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '20px', fontWeight: 600 }}>
            Upload Banner Link
          </h2>

          <form onSubmit={handleAddBanner} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="bimg">Image URL *</label>
              <input
                id="bimg"
                type="text"
                placeholder="https://images.unsplash.com/photo-..."
                className="form-input"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                required
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Supported formats: JPEG, PNG, WebP. Max size: 5MB check.
              </span>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="btitle">Overlay Title (Optional)</label>
              <input
                id="btitle"
                type="text"
                placeholder="E.g., Autumn Collection 50% OFF"
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="blink">Redirect Link URL (Optional)</label>
              <input
                id="blink"
                type="text"
                placeholder="E.g., /?category=Electronics"
                className="form-input"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Plus size={16} />
              {submitting ? 'Uploading...' : 'Publish Banner'}
            </button>
          </form>
        </div>

        {/* Right Column: Listing preview */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '20px', fontWeight: 600 }}>
            Active Banners Grid ({banners.length})
          </h2>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
              <div className="spinner"></div>
            </div>
          ) : banners.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {banners.map((ban) => (
                <div key={ban._id} className="glass-card" style={{
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 'var(--radius-md)',
                  height: '140px'
                }}>
                  {/* Banner Image Background */}
                  <img
                    src={ban.imageUrl}
                    alt={ban.title || 'Banner'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.6)' }}
                  />

                  {/* Text details Overlay */}
                  <div style={{
                    position: 'absolute',
                    bottom: '15px',
                    left: '15px',
                    right: '15px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    zIndex: 2
                  }}>
                    <div>
                      <h4 style={{ color: 'white', fontSize: '1.05rem', fontWeight: 600 }}>
                        {ban.title || 'Untitled Banner'}
                      </h4>
                      {ban.link && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 500 }}>
                          Redirects to: {ban.link}
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteBanner(ban._id)}
                      className="btn btn-danger btn-sm"
                      style={{ padding: '6px' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <ImageIcon size={36} style={{ marginBottom: '10px' }} />
              <p>No banners uploaded yet. Add links using the panel on the left.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default AdminBanners;
