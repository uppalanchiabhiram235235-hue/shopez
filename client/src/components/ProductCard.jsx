import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { Star, ShoppingCart } from 'lucide-react';

const ProductCard = ({ product }) => {
  const { addToCart } = useContext(CartContext);
  const [adding, setAdding] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const navigate = useNavigate();

  const { _id, name, description, price, discount, image, category, averageRating = 0, reviews = [] } = product;

  // Calculate discounted price locally in case backend virtual is not serialized
  const finalPrice = discount > 0 ? price - (price * discount) / 100 : price;

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Stop navigation to details page
    e.stopPropagation();
    
    setAdding(true);
    setStatusMsg('');
    
    const result = await addToCart(_id, 1);
    
    if (result.success) {
      setStatusMsg('Added!');
      setTimeout(() => setStatusMsg(''), 2000);
    } else if (result.requireLogin) {
      navigate('/login');
    } else {
      setStatusMsg('Failed');
      setTimeout(() => setStatusMsg(''), 2000);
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
          size={14}
          fill={i <= floorRating ? 'var(--warning)' : 'none'}
          color={i <= floorRating ? 'var(--warning)' : 'var(--text-muted)'}
          style={{ marginRight: '1px' }}
        />
      );
    }
    return stars;
  };

  return (
    <div className="glass-card fade-in" style={{
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      height: '100%',
      cursor: 'pointer',
      textAlign: 'left'
    }} onClick={() => navigate(`/product/${_id}`)}>
      {/* Discount Badge */}
      {discount > 0 && (
        <span className="badge badge-danger" style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          zIndex: 10,
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }}>
          -{discount}% Off
        </span>
      )}

      {/* Product Image */}
      <div style={{
        width: '100%',
        height: '200px',
        background: 'var(--bg-secondary)',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {image ? (
          <img
            src={image}
            alt={name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform var(--transition-normal)'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          />
        ) : (
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.85rem'
          }}>
            No Image Available
          </div>
        )}
      </div>

      {/* Card Body */}
      <div style={{
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1
      }}>
        {/* Category */}
        <span style={{
          fontSize: '0.75rem',
          color: 'var(--primary)',
          fontWeight: 600,
          textTransform: 'uppercase',
          marginBottom: '6px'
        }}>
          {category || 'Uncategorized'}
        </span>

        {/* Name */}
        <h3 style={{
          fontSize: '1.1rem',
          fontWeight: 600,
          marginBottom: '8px',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          color: 'var(--text-primary)'
        }}>
          {name}
        </h3>

        {/* Short description */}
        <p style={{
          fontSize: '0.85rem',
          color: 'var(--text-secondary)',
          marginBottom: '12px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          height: '40px',
          lineHeight: '20px'
        }}>
          {description}
        </p>

        {/* Reviews and Ratings */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '16px'
        }}>
          <div style={{ display: 'flex' }}>{renderStars(averageRating)}</div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            ({reviews.length})
          </span>
        </div>

        {/* Footer Pricing & Action */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 'auto'
        }}>
          {/* Prices */}
          <div>
            {discount > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{
                  fontSize: '0.8rem',
                  color: 'var(--text-muted)',
                  textDecoration: 'line-through'
                }}>
                  ${price.toFixed(2)}
                </span>
                <span style={{
                  fontSize: '1.2rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)'
                }}>
                  ${finalPrice.toFixed(2)}
                </span>
              </div>
            ) : (
              <span style={{
                fontSize: '1.2rem',
                fontWeight: 700,
                color: 'var(--text-primary)'
              }}>
                ${price.toFixed(2)}
              </span>
            )}
          </div>

          {/* Shop Now Button */}
          <button
            onClick={handleAddToCart}
            disabled={adding}
            className="btn btn-primary"
            style={{
              padding: '8px 12px',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: 'none',
              background: statusMsg === 'Added!' ? 'var(--success)' : 'var(--accent-gradient)'
            }}
          >
            <ShoppingCart size={14} />
            {adding ? 'Adding...' : statusMsg ? statusMsg : 'Shop Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
