import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit, Trash2, X, CheckCircle, AlertCircle, ShoppingBag } from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form Mode
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discount, setDiscount] = useState('0');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [stock, setStock] = useState('10');

  // Messages
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Fetch all products (limit high for admin list)
      const res = await api.get('/products', { params: { limit: 100 } });
      setProducts(res.data.data || []);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Failed to fetch products list.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/products/categories');
      setCategories(res.data.data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleOpenAddModal = () => {
    setEditMode(false);
    setSelectedProductId(null);
    setName('');
    setDescription('');
    setPrice('');
    setDiscount('0');
    setCategory(categories[0] ? (typeof categories[0] === 'string' ? categories[0] : categories[0].name) : '');
    setImage('');
    setStock('10');
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleOpenEditModal = (prod) => {
    setEditMode(true);
    setSelectedProductId(prod._id);
    setName(prod.name);
    setDescription(prod.description);
    setPrice(prod.price.toString());
    setDiscount(prod.discount.toString());
    setCategory(prod.category);
    setImage(prod.image);
    setStock(prod.stock.toString());
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    const priceNum = parseFloat(price);
    const discountNum = parseFloat(discount);
    const stockNum = parseInt(stock);

    // Form validation checks
    if (!name.trim() || !description.trim() || !category.trim() || !image.trim()) {
      setError('Please complete all required fields.');
      setSubmitting(false);
      return;
    }
    if (isNaN(priceNum) || priceNum < 0) {
      setError('Price must be a positive number.');
      setSubmitting(false);
      return;
    }
    if (isNaN(discountNum) || discountNum < 0 || discountNum > 100) {
      setError('Discount must be between 0 and 100%.');
      setSubmitting(false);
      return;
    }
    if (isNaN(stockNum) || stockNum < 0) {
      setError('Stock quantity cannot be negative.');
      setSubmitting(false);
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: priceNum,
      discount: discountNum,
      category: category.trim(),
      image: image.trim(),
      stock: stockNum
    };

    try {
      if (editMode) {
        await api.put(`/admin/products/${selectedProductId}`, payload);
        setSuccess('Product updated successfully!');
      } else {
        await api.post('/admin/products', payload);
        setSuccess('Product added successfully!');
      }
      setTimeout(() => {
        setShowModal(false);
        fetchProducts();
      }, 1500);
    } catch (err) {
      console.error('Submit product error:', err);
      setError(err.response?.data?.error || 'Failed to submit product details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product from the catalog?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/admin/products/${id}`);
      setSuccess('Product deleted successfully!');
      fetchProducts();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Delete product error:', err);
      setError(err.response?.data?.error || 'Failed to delete product.');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Product Catalog Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Add, update, or remove shop inventory items</p>
        </div>

        <button onClick={handleOpenAddModal} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Plus size={18} />
          Add Product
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

      {/* Catalog Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="spinner"></div>
        </div>
      ) : products.length > 0 ? (
        <div className="glass-card" style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                <th style={{ padding: '16px' }}>Image</th>
                <th style={{ padding: '16px' }}>Product Details</th>
                <th style={{ padding: '16px' }}>Category</th>
                <th style={{ padding: '16px' }}>Price & Off</th>
                <th style={{ padding: '16px' }}>Stock</th>
                <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => (
                <tr key={prod._id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }}>
                  {/* Image */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ width: '50px', height: '50px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {prod.image ? (
                        <img src={prod.image} alt={prod.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>No Image</span>
                      )}
                    </div>
                  </td>

                  {/* Details */}
                  <td style={{ padding: '12px 16px', maxWidth: '300px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{prod.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {prod.description}
                    </div>
                  </td>

                  {/* Category */}
                  <td style={{ padding: '12px 16px' }}>
                    <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>
                      {prod.category}
                    </span>
                  </td>

                  {/* Price */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>${prod.price.toFixed(2)}</div>
                    {prod.discount > 0 && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--error)' }}>
                        -{prod.discount}% Off
                      </span>
                    )}
                  </td>

                  {/* Stock */}
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      fontWeight: 600,
                      color: prod.stock > 0 ? 'var(--text-primary)' : 'var(--error)'
                    }}>
                      {prod.stock}
                    </span>
                  </td>

                  {/* Actions */}
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                      <button
                        onClick={() => handleOpenEditModal(prod)}
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '6px' }}
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(prod._id)}
                        className="btn btn-danger btn-sm"
                        style={{ padding: '6px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '50px 20px', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
          <ShoppingBag size={40} style={{ color: 'var(--text-muted)', marginBottom: '15px' }} />
          <h3 style={{ color: 'var(--text-primary)' }}>Catalog is Empty</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Click "Add Product" to list your first catalog item.</p>
        </div>
      )}

      {/* Add / Edit Form Modal Dialog */}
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
            maxWidth: '550px',
            maxHeight: '90vh',
            overflowY: 'auto',
            background: 'var(--bg-secondary)',
            padding: '30px',
            borderRadius: 'var(--radius-lg)',
            position: 'relative'
          }}>
            
            {/* Modal Close Button */}
            <button onClick={() => setShowModal(false)} style={{
              position: 'absolute',
              top: '15px', right: '15px',
              color: 'var(--text-secondary)'
            }}>
              <X size={20} />
            </button>

            <h2 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)', marginBottom: '20px', fontWeight: 600 }}>
              {editMode ? 'Edit Product Details' : 'Add New Product'}
            </h2>

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              
              <div className="form-group">
                <label className="form-label" htmlFor="pname">Product Name *</label>
                <input
                  id="pname"
                  type="text"
                  placeholder="E.g., Wireless Headset"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pdesc">Product Description *</label>
                <textarea
                  id="pdesc"
                  rows="3"
                  placeholder="Describe your item details..."
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="pprice">Price ($) *</label>
                  <input
                    id="pprice"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="99.99"
                    className="form-input"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="pdiscount">Discount (%)</label>
                  <input
                    id="pdiscount"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    className="form-input"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="pcat">Category *</label>
                  <select
                    id="pcat"
                    className="form-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    style={{ background: 'var(--bg-primary)' }}
                  >
                    {categories.length > 0 ? (
                      categories.map((catItem) => {
                        const name = typeof catItem === 'string' ? catItem : catItem.name;
                        return <option key={name} value={name}>{name}</option>;
                      })
                    ) : (
                      <option value="Uncategorized">Uncategorized</option>
                    )}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="pstock">Stock Qty *</label>
                  <input
                    id="pstock"
                    type="number"
                    min="0"
                    placeholder="10"
                    className="form-input"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pimg">Product Image URL *</label>
                <input
                  id="pimg"
                  type="text"
                  placeholder="https://images.unsplash.com/photo-..."
                  className="form-input"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  required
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
                  {submitting ? 'Submitting...' : editMode ? 'Save Changes' : 'Create Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminProducts;
