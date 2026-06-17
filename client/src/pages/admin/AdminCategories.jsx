import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit, Trash2, X, CheckCircle, AlertCircle, FolderOpen } from 'lucide-react';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Edit mode
  const [editMode, setEditMode] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  // Form inputs
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Delete/Reassign inputs
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [reassignTo, setReassignTo] = useState('Uncategorized');

  // Messages
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products/categories');
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setError('Failed to fetch categories list.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditMode(false);
    setSelectedCategoryId(null);
    setName('');
    setDescription('');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleOpenEditModal = (cat) => {
    setEditMode(true);
    setSelectedCategoryId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleOpenDeleteModal = (cat) => {
    setCategoryToDelete(cat);
    // Find first other category to default reassignment to
    const otherCats = categories.filter(c => c._id !== cat._id);
    setReassignTo(otherCats[0] ? otherCats[0].name : 'Uncategorized');
    setError('');
    setSuccess('');
    setShowDeleteModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!name.trim()) {
      setError('Category name is required.');
      setSubmitting(false);
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim()
    };

    try {
      if (editMode) {
        await api.put(`/admin/categories/${selectedCategoryId}`, payload);
        setSuccess('Category updated successfully!');
      } else {
        await api.post('/admin/categories', payload);
        setSuccess('Category created successfully!');
      }
      setTimeout(() => {
        setShowModal(false);
        fetchCategories();
      }, 1500);
    } catch (err) {
      console.error('Submit category error:', err);
      setError(err.response?.data?.error || 'Failed to submit category details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const response = await api.delete(`/admin/categories/${categoryToDelete._id}`, {
        data: { reassignTo }
      });
      const data = response.data.data;
      setSuccess(`Category deleted successfully! ${data.reassignmentCount} products reassigned to ${data.reassignedTo}.`);
      
      setTimeout(() => {
        setShowDeleteModal(false);
        fetchCategories();
      }, 2000);
    } catch (err) {
      console.error('Delete category error:', err);
      setError(err.response?.data?.error || 'Failed to delete category.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Category Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Organize catalog layout with custom categories</p>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={18} />
          Create Category
        </button>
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

      {/* Categories Table/List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="spinner"></div>
        </div>
      ) : categories.length > 0 ? (
        <div className="glass-card" style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                <th style={{ padding: '16px' }}>Category Name</th>
                <th style={{ padding: '16px' }}>Description</th>
                <th style={{ padding: '16px' }}>Products Count</th>
                <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => {
                const isConfigDoc = typeof cat === 'string';
                const catName = isConfigDoc ? cat : cat.name;
                const catDesc = isConfigDoc ? 'No description' : (cat.description || 'No description');
                const catCount = isConfigDoc ? 0 : (cat.productCount || 0);

                return (
                  <tr key={isConfigDoc ? cat : cat._id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}>
                    {/* Name */}
                    <td style={{ padding: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {catName}
                    </td>

                    {/* Description */}
                    <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                      {catDesc}
                    </td>

                    {/* Products Count */}
                    <td style={{ padding: '16px' }}>
                      <span className="badge badge-primary">
                        {catCount} products
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      {!isConfigDoc && (
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleOpenEditModal(cat)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '6px' }}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handleOpenDeleteModal(cat)}
                            className="btn btn-danger btn-sm"
                            style={{ padding: '6px' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '50px 20px', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
          <FolderOpen size={40} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
          <h3 style={{ color: 'var(--text-primary)' }}>No Categories Listed</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Click "Create Category" to construct custom catalog dividers.</p>
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="glass-card fade-in" style={{
            width: '100%',
            maxWidth: '450px',
            background: 'var(--bg-secondary)',
            padding: '30px',
            borderRadius: 'var(--radius-lg)',
            position: 'relative'
          }}>
            
            <button onClick={() => setShowModal(false)} style={{
              position: 'absolute',
              top: '15px', right: '15px',
              color: 'var(--text-secondary)'
            }}>
              <X size={20} />
            </button>

            <h2 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', marginBottom: '20px', fontWeight: 600 }}>
              {editMode ? 'Edit Category' : 'Create Category'}
            </h2>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="cname">Category Name *</label>
                <input
                  id="cname"
                  type="text"
                  placeholder="E.g., Electronics, Fashion"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cdesc">Description</label>
                <textarea
                  id="cdesc"
                  rows="3"
                  placeholder="Provide category description details..."
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {submitting ? 'Submitting...' : editMode ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete / Reassign Products Modal Dialog */}
      {showDeleteModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="glass-card fade-in" style={{
            width: '100%',
            maxWidth: '450px',
            background: 'var(--bg-secondary)',
            padding: '30px',
            borderRadius: 'var(--radius-lg)',
            position: 'relative'
          }}>
            
            <button onClick={() => setShowDeleteModal(false)} style={{
              position: 'absolute',
              top: '15px', right: '15px',
              color: 'var(--text-secondary)'
            }}>
              <X size={20} />
            </button>

            <h2 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: 'var(--error)', marginBottom: '15px', fontWeight: 600 }}>
              Delete Category
            </h2>
            
            <p style={{ color: 'var(--text-primary)', marginBottom: '15px', fontSize: '0.95rem' }}>
              Are you sure you want to delete the category <strong style={{ color: 'var(--text-primary)' }}>"{categoryToDelete?.name}"</strong>?
            </p>

            <form onSubmit={handleDeleteSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div className="form-group" style={{ background: 'var(--bg-secondary)', padding: '15px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <label className="form-label" htmlFor="reassignSelect">Reassign products to:</label>
                <select
                  id="reassignSelect"
                  className="form-input"
                  value={reassignTo}
                  onChange={(e) => setReassignTo(e.target.value)}
                  style={{ background: 'var(--bg-primary)', marginTop: '8px' }}
                >
                  <option value="Uncategorized">Uncategorized (Default)</option>
                  {categories
                    .filter(c => c._id !== categoryToDelete?._id)
                    .map((c) => {
                      const name = typeof c === 'string' ? c : c.name;
                      return <option key={name} value={name}>{name}</option>;
                    })}
                </select>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', display: 'block' }}>
                  All products currently under "{categoryToDelete?.name}" will be updated to your selection.
                </span>
              </div>

              <div style={{ display: 'flex', gap: '15px', marginTop: '15px' }}>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary"
                  style={{ flex: 1, background: 'var(--error)' }}
                >
                  {submitting ? 'Deleting...' : 'Delete & Reassign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminCategories;
