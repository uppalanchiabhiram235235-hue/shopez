import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';

const CartPage = () => {
  const { cart, loading, removeFromCart, updateQuantity, clearCart, totalItems, totalAmount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleQtyChange = async (productId, size, currentQty, amount) => {
    const nextQty = currentQty + amount;
    if (nextQty < 1) return;
    await updateQuantity(productId, nextQty, size);
  };

  const handleRemoveItem = async (productId, size) => {
    await removeFromCart(productId, size);
  };

  const handleQtyClick = async (productId, size, currentQty, amount) => {
    await handleQtyChange(productId, size, currentQty, amount);
  };

  if (loading && cart.products.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      <h1 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-heading)' }}>
        Your Shopping Cart
      </h1>

      {cart.products && cart.products.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '30px',
          alignItems: 'start',
          /* On wide screens, 2-column layout */
          lg: 'repeat(12, 1fr)'
        }}>
          {/* Main items panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {cart.products.map((item) => {
              const product = item.productId;
              if (!product) return null;
              
              const finalPrice = product.discount > 0 ? product.price - (product.price * product.discount) / 100 : product.price;
              const subtotal = finalPrice * item.quantity;

              return (
                <div key={`${product._id}-${item.size || ''}`} className="glass-card" style={{
                  padding: '20px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  flexWrap: 'wrap'
                }}>
                  {/* Item Image */}
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    background: 'var(--bg-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {product.image ? (
                      <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>No Image</span>
                    )}
                  </div>

                  {/* Item Details */}
                  <div style={{ flex: 1, minWidth: '200px' }}>
                    <Link to={`/product/${product._id}`} style={{
                      fontWeight: 600,
                      fontSize: '1.05rem',
                      color: 'var(--text-primary)',
                      marginBottom: '4px',
                      display: 'block'
                    }}>
                      {product.name}
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--primary)', textTransform: 'uppercase', fontWeight: 500 }}>
                        {product.category}
                      </span>
                      {item.size && (
                        <span style={{
                          fontSize: '0.8rem',
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-primary)',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          border: '1px solid var(--border-color)',
                          fontWeight: 600
                        }}>
                          Size: {item.size}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quantity Actions */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    padding: '4px',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <button
                      onClick={() => handleQtyClick(product._id, item.size, item.quantity, -1)}
                      disabled={item.quantity <= 1}
                      style={{ padding: '6px', display: 'flex', opacity: item.quantity <= 1 ? 0.3 : 1 }}
                    >
                      <Minus size={14} />
                    </button>
                    <span style={{ fontWeight: 600, width: '30px', textAlign: 'center', fontSize: '0.95rem' }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleQtyClick(product._id, item.size, item.quantity, 1)}
                      disabled={item.quantity >= product.stock}
                      style={{ padding: '6px', display: 'flex', opacity: item.quantity >= product.stock ? 0.3 : 1 }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  {/* Pricing Details */}
                  <div style={{ minWidth: '100px', textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--text-primary)' }}>
                      ${subtotal.toFixed(2)}
                    </div>
                    {product.discount > 0 && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        (${finalPrice.toFixed(2)} each)
                      </span>
                    )}
                  </div>

                  {/* Trash Action */}
                  <button
                    onClick={() => handleRemoveItem(product._id, item.size)}
                    style={{
                      padding: '8px',
                      color: 'var(--error)',
                      background: 'rgba(239, 68, 68, 0.05)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid rgba(239, 68, 68, 0.1)'
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}

            {/* Clear Cart Button */}
            <button
              onClick={clearCart}
              className="btn btn-danger btn-sm"
              style={{ alignSelf: 'flex-start' }}
            >
              Clear Cart
            </button>
          </div>

          {/* Cart Pricing Summary Panel */}
          <div className="glass-card" style={{
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            width: '100%',
            maxWidth: '380px',
            marginLeft: 'auto'
          }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '20px', fontWeight: 600 }}>
              Order Summary
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Total Items</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{totalItems}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Shipping</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', marginBottom: '20px' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '25px' }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Total Cost</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
                ${totalAmount.toFixed(2)}
              </span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              Proceed to Checkout
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="glass-card" style={{
          padding: '60px 40px',
          textAlign: 'center',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px'
        }}>
          <div style={{
            background: 'var(--primary-light)',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary)'
          }}>
            <ShoppingBag size={30} />
          </div>
          <h2>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
            It looks like you haven't added any products to your cart yet. Visit our product catalog to discover premium items.
          </p>
          <Link to="/" className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)' }}>
            Start Shopping
          </Link>
        </div>
      )}
    </div>
  );
};

export default CartPage;
