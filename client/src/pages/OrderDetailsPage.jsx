import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { ShoppingBag, Calendar, MapPin, CreditCard, ChevronRight, PackageCheck, AlertCircle } from 'lucide-react';

const OrderDetailsPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrderDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await api.get(`/orders/${orderId}`);
        setOrder(response.data.data);
      } catch (err) {
        console.error('Error fetching order details:', err);
        setError(err.response?.data?.error || 'Failed to load order details.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrderDetails();
  }, [orderId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--error)', marginBottom: '15px' }}>Error</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '25px' }}>{error || 'Order details could not be found.'}</p>
        <Link to="/" className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)' }}>
          Back to Catalog
        </Link>
      </div>
    );
  }

  const {
    shippingAddress,
    paymentMethod,
    paymentStatus,
    totalAmount,
    status,
    productRequirements,
    products = [],
    createdAt
  } = order;

  // Define steps for order tracking
  const steps = [
    { id: 'pending', label: 'Placed' },
    { id: 'processing', label: 'Processing' },
    { id: 'shipped', label: 'Shipped' },
    { id: 'delivered', label: 'Delivered' }
  ];

  // Helper to determine the current step index
  const getCurrentStepIndex = () => {
    if (status === 'cancelled') return -1;
    return steps.findIndex(s => s.id === status);
  };

  const currentStepIdx = getCurrentStepIndex();

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case 'credit_card': return 'Credit Card';
      case 'debit_card': return 'Debit Card';
      case 'paypal': return 'PayPal';
      case 'cash_on_delivery': return 'Cash on Delivery';
      default: return method;
    }
  };

  return (
    <div className="container" style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      <div style={{ display: 'flex', gap: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
        <Link to="/" style={{ color: 'var(--text-secondary)' }}>ShopEZ</Link>
        <ChevronRight size={14} />
        <Link to="/profile" style={{ color: 'var(--text-secondary)' }}>My Account</Link>
        <ChevronRight size={14} />
        <span>Order {orderId}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', marginBottom: '8px' }}>
            Order {orderId}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} />
              {new Date(createdAt).toLocaleDateString()}
            </span>
            <span>•</span>
            <span className={`badge ${status === 'delivered' ? 'badge-success' : status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`}>
              {status}
            </span>
          </div>
        </div>

        <Link to="/" className="btn btn-outline">
          Continue Shopping
        </Link>
      </div>

      {/* Tracker Timeline Progress Bar */}
      {status === 'cancelled' ? (
        <div className="glass-card" style={{
          padding: '20px',
          borderColor: 'var(--error)',
          background: 'var(--error-light)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          borderRadius: 'var(--radius-md)'
        }}>
          <AlertCircle size={24} color="var(--error)" />
          <div>
            <h4 style={{ color: 'var(--text-primary)', fontWeight: 600 }}>This order has been cancelled</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Please reach out to support if you have any questions.
            </p>
          </div>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '30px 20px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            position: 'relative',
            alignItems: 'center'
          }}>
            {/* Timeline Line Connector */}
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '10%',
              right: '10%',
              height: '4px',
              background: 'var(--border-color)',
              zIndex: 1
            }} />
            <div style={{
              position: 'absolute',
              top: '20px',
              left: '10%',
              width: `${(currentStepIdx / (steps.length - 1)) * 80}%`,
              height: '4px',
              background: 'var(--primary)',
              zIndex: 1,
              transition: 'width 0.5s ease-in-out'
            }} />

            {/* Steps Nodes */}
            {steps.map((st, idx) => {
              const isCompleted = idx <= currentStepIdx;
              const isActive = idx === currentStepIdx;

              return (
                <div key={st.id} style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  zIndex: 2,
                  width: '20%'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: isCompleted ? 'var(--primary)' : 'var(--bg-secondary)',
                    border: '2px solid',
                    borderColor: isCompleted ? 'var(--primary)' : 'var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isCompleted ? 'white' : 'var(--text-muted)',
                    boxShadow: isActive ? 'var(--shadow-glow)' : 'none',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    transition: 'all 0.3s'
                  }}>
                    {isCompleted && idx < currentStepIdx ? (
                      <span style={{ fontSize: '1.2rem' }}>✓</span>
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span style={{
                    marginTop: '10px',
                    fontSize: '0.85rem',
                    fontWeight: isCompleted ? 600 : 500,
                    color: isCompleted ? 'var(--text-primary)' : 'var(--text-muted)'
                  }}>
                    {st.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Details Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '30px',
        /* Responsive */
        lg: '1fr 380px'
      }}>
        
        {/* Left Panel: Items list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '20px', fontWeight: 600 }}>
              Ordered Items
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {products.map((item, index) => {
                const subtotal = item.price * item.quantity;
                return (
                  <div key={index} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: index < products.length - 1 ? '16px' : '0',
                    borderBottom: index < products.length - 1 ? '1px solid var(--border-color)' : 'none'
                  }}>
                    <div>
                      <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                        {item.name} {item.size && `(${item.size})`}
                      </h4>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        ${item.price.toFixed(2)} x {item.quantity}
                      </span>
                    </div>

                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      ${subtotal.toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* Specific Custom Requirements/Delivery details */}
          {productRequirements && (
            <div className="glass-card" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '10px', fontWeight: 600 }}>
                Special Instructions
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                {productRequirements}
              </p>
            </div>
          )}
        </div>

        {/* Right Panel: Delivery Address & Payment summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Shipping Details */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
              <MapPin size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 600 }}>Shipping Address</h3>
            </div>
            {shippingAddress ? (
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                <p style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Recipient Delivery</p>
                <p>{shippingAddress.street}</p>
                <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}</p>
                <p>{shippingAddress.country}</p>
              </div>
            ) : (
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>No shipping details</span>
            )}
          </div>

          {/* Payment Details */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
              <CreditCard size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 600 }}>Payment Info</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Method</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{getPaymentMethodLabel(paymentMethod)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                <span className={`badge ${paymentStatus === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                  {paymentStatus}
                </span>
              </div>
              
              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '8px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Paid Total</span>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>
                  ${totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default OrderDetailsPage;
