import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { CartContext } from '../context/CartContext';
import { Star, ShoppingCart, ArrowLeft, ShieldCheck, Check } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [adding, setAdding] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/products/${id}`);
        const prodData = res.data.data;
        setProduct(prodData);
        if (prodData.sizes && prodData.sizes.length > 0) {
          setSelectedSize(prodData.sizes[0]);
        }
      } catch (err) {
        console.error('Error fetching product details:', err);
        setError(err.response?.data?.error || 'Product not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--error)', marginBottom: '15px' }}>Error</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '25px' }}>{error || 'Product details could not be loaded.'}</p>
        <Link to="/" className="btn btn-outline" style={{ borderRadius: 'var(--radius-full)' }}>
          <ArrowLeft size={16} /> Back to Catalog
        </Link>
      </div>
    );
  }

  const { name, description, price, discount, image, category, stock, averageRating = 0, reviews = [], sizes = [] } = product;

  const finalPrice = discount > 0 ? price - (price * discount) / 100 : price;

  const handleAddToCart = async () => {
    setAdding(true);
    setStatusMsg('');
    
    const sizeParam = sizes.length > 0 ? selectedSize : null;
    const result = await addToCart(product._id, quantity, sizeParam);
    
    if (result.success) {
      setStatusMsg('Added to cart!');
      setTimeout(() => setStatusMsg(''), 3000);
    } else if (result.requireLogin) {
      navigate('/login');
    } else {
      setStatusMsg(result.error || 'Failed to add');
      setTimeout(() => setStatusMsg(''), 3000);
    }
    setAdding(false);
  };

  const renderStars = (rating) => {
    const stars = [];
    const floorRating = Math.floor(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          size={16}
          fill={i <= floorRating ? 'var(--warning)' : 'none'}
          color={i <= floorRating ? 'var(--warning)' : 'var(--text-muted)'}
          style={{ marginRight: '2px' }}
        />
      );
    }
    return stars;
  };

  return (
    <div className="container" style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Back Link */}
      <Link to="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.95rem',
        fontWeight: 500,
        color: 'var(--text-secondary)',
        alignSelf: 'flex-start'
      }}>
        <ArrowLeft size={16} />
        Back to Catalog
      </Link>

      {/* Details Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '40px',
        alignItems: 'start'
      }}>
        
        {/* Left Column - Product Image */}
        <div className="glass-card" style={{
          width: '100%',
          maxHeight: '450px',
          overflow: 'hidden',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--bg-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          {image ? (
            <img
              src={image}
              alt={name}
              style={{
                width: '100%',
                maxHeight: '400px',
                objectFit: 'contain',
                borderRadius: 'var(--radius-md)'
              }}
            />
          ) : (
            <div style={{ padding: '100px 0', color: 'var(--text-muted)' }}>
              No image available for this product
            </div>
          )}
        </div>

        {/* Right Column - Product details */}
        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div>
            {/* Category */}
            <span className="badge badge-primary" style={{ marginBottom: '10px' }}>
              {category}
            </span>
            
            {/* Name */}
            <h1 style={{ fontSize: '2.5rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
              {name}
            </h1>
            
            {/* Ratings */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ display: 'flex' }}>{renderStars(averageRating)}</div>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {averageRating.toFixed(1)} Stars ({reviews.length} Reviews)
              </span>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

          {/* Pricing */}
          <div>
            {discount > 0 ? (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  ${finalPrice.toFixed(2)}
                </span>
                <span style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>
                  ${price.toFixed(2)}
                </span>
                <span className="badge badge-danger" style={{ fontSize: '0.8rem' }}>
                  -{discount}% Off
                </span>
              </div>
            ) : (
              <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                ${price.toFixed(2)}
              </span>
            )}
            
            {/* Inventory Status */}
            <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: stock > 0 ? 'var(--success)' : 'var(--error)'
              }}></span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {stock > 0 ? `In Stock (${stock} available)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '8px', color: 'var(--text-primary)' }}>Product Description</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.7' }}>
              {description}
            </p>
          </div>

          {/* Size Selector */}
          {sizes && sizes.length > 0 && (
            <div style={{ textAlign: 'left', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>
                Select Size
              </h3>
              <div style={{ display: 'flex', gap: '10px' }}>
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-md)',
                      border: '2px solid',
                      borderColor: selectedSize === sz ? 'var(--primary)' : 'var(--border-color)',
                      background: selectedSize === sz ? 'var(--primary)' : 'var(--bg-secondary)',
                      color: selectedSize === sz ? '#ffffff' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

          {/* Cart Controls */}
          {stock > 0 ? (
            <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Quantity</label>
                <input
                  type="number"
                  min="1"
                  max={stock}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(stock, parseInt(e.target.value) || 1)))}
                  className="form-input"
                  style={{ width: '80px', padding: '8px', textAlign: 'center', background: 'var(--bg-secondary)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', width: '220px', gap: '5px', marginTop: '20px' }}>
                <button
                  onClick={handleAddToCart}
                  disabled={adding}
                  className="btn btn-primary"
                  style={{
                    padding: '12px',
                    width: '100%',
                    background: statusMsg.startsWith('Added') ? 'var(--success)' : 'var(--accent-gradient)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  {statusMsg.startsWith('Added') ? <Check size={18} /> : <ShoppingCart size={18} />}
                  {adding ? 'Adding...' : statusMsg ? statusMsg : 'Add to Cart'}
                </button>
              </div>
            </div>
          ) : (
            <button className="btn btn-secondary" disabled style={{ width: '220px', padding: '12px' }}>
              Out of Stock
            </button>
          )}

          {/* Security details trust badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            marginTop: '10px'
          }}>
            <ShieldCheck size={16} color="var(--success)" />
            <span>Secure Checkout and 100% Buyer Protection Guaranteed</span>
          </div>

        </div>
      </div>

      {/* Reviews Section */}
      <div style={{ textAlign: 'left', marginTop: '30px' }}>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
          Customer Reviews ({reviews.length})
        </h2>
        
        {reviews.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {reviews.map((rev, index) => (
              <div key={index} className="glass-card" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>User ID: {rev.userId}</span>
                    <div style={{ display: 'flex' }}>{renderStars(rev.rating)}</div>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(rev.date).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', borderRadius: 'var(--radius-md)' }}>
            <p style={{ color: 'var(--text-secondary)' }}>There are no reviews for this product yet.</p>
          </div>
        )}
      </div>

    </div>
  );
};

export default ProductDetails;
