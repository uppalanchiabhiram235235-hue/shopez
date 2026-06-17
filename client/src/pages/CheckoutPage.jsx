import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import api from '../services/api';
import { CreditCard, Truck, AlertTriangle, ArrowLeft } from 'lucide-react';

const CheckoutPage = () => {
  const { cart, totalAmount, clearCart, fetchCart } = useContext(CartContext);
  const navigate = useNavigate();

  // Redirect to cart if empty
  useEffect(() => {
    if (!cart || cart.products.length === 0) {
      navigate('/cart');
    }
  }, [cart, navigate]);

  // Shipping Address State
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  
  // Mock Payment Fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Custom Requirements
  const [productRequirements, setProductRequirements] = useState('');

  // Error/Loading States
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    // Basic address validations
    if (!street.trim() || !city.trim() || !state.trim() || !postalCode.trim() || !country.trim()) {
      setError('Please complete all shipping address fields.');
      setSubmitting(false);
      return;
    }

    // Basic card validation if applicable
    if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
      if (!cardNumber || !cardExpiry || !cardCvv) {
        setError('Please complete your credit/debit card information.');
        setSubmitting(false);
        return;
      }
      if (cardNumber.replace(/\s/g, '').length < 16) {
        setError('Card number must be 16 digits.');
        setSubmitting(false);
        return;
      }
    }

    try {
      const orderPayload = {
        shippingAddress: {
          street: street.trim(),
          city: city.trim(),
          state: state.trim(),
          postalCode: postalCode.trim(),
          country: country.trim()
        },
        paymentMethod,
        productRequirements: productRequirements.trim() || undefined
      };

      const response = await api.post('/orders', orderPayload);
      const orderData = response.data.data;

      // Sync the cart state to empty in CartContext
      await fetchCart();

      // Navigate to order confirmation
      navigate(`/order/${orderData.orderId}`);
    } catch (err) {
      console.error('Order placement failed:', err);
      setError(err.response?.data?.error || 'Order placement failed. Please verify payment details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      <Link to="/cart" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '0.95rem',
        color: 'var(--text-secondary)'
      }}>
        <ArrowLeft size={16} />
        Back to Cart
      </Link>

      <h1 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-heading)' }}>
        Checkout Securely
      </h1>

      {error && (
        <div style={{
          background: 'var(--error-light)',
          color: 'var(--error)',
          padding: '16px',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        }}>
          <AlertTriangle size={20} />
          <span style={{ fontSize: '0.95rem' }}>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '40px',
        /* Responsive design */
        lg: 'repeat(12, 1fr)'
      }}>
        
        {/* Left Column: Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Section 1: Shipping Address */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <Truck size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 600 }}>Shipping Information</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="street">Street Address</label>
                <input
                  id="street"
                  type="text"
                  placeholder="123 Main St, Apt 4B"
                  className="form-input"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="city">City</label>
                  <input
                    id="city"
                    type="text"
                    placeholder="New York"
                    className="form-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="state">State / Province</label>
                  <input
                    id="state"
                    type="text"
                    placeholder="NY"
                    className="form-input"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="postalCode">Postal Code</label>
                  <input
                    id="postalCode"
                    type="text"
                    placeholder="10001"
                    className="form-input"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="country">Country</label>
                  <input
                    id="country"
                    type="text"
                    placeholder="United States"
                    className="form-input"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Payment Details */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <CreditCard size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 600 }}>Payment Method</h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '12px'
              }}>
                {[
                  { id: 'cash_on_delivery', name: 'Cash on Delivery' },
                  { id: 'credit_card', name: 'Credit Card' },
                  { id: 'debit_card', name: 'Debit Card' },
                  { id: 'paypal', name: 'PayPal' }
                ].map((pm) => (
                  <label key={pm.id} style={{
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid',
                    borderColor: paymentMethod === pm.id ? 'var(--primary)' : 'var(--border-color)',
                    background: paymentMethod === pm.id ? 'var(--primary)' : 'var(--bg-secondary)',
                    color: paymentMethod === pm.id ? 'white' : 'var(--text-primary)',
                    textAlign: 'center',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    transition: 'all 0.2s'
                  }}>
                    <input
                      type="radio"
                      name="payment_method"
                      value={pm.id}
                      checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)}
                      style={{ display: 'none' }}
                    />
                    {pm.name}
                  </label>
                ))}
              </div>

              {/* Conditional Card inputs */}
              {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
                <div className="fade-in" style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px',
                  background: 'var(--bg-secondary)',
                  padding: '20px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)'
                }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="cardNumber">Card Number</label>
                    <input
                      id="cardNumber"
                      type="text"
                      placeholder="4000 1234 5678 9010"
                      maxLength="19"
                      className="form-input"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/[^\d\s]/g, '').replace(/(\d{4})(?=\d)/g, '$1 '))}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="cardExpiry">Expiration Date</label>
                      <input
                        id="cardExpiry"
                        type="text"
                        placeholder="MM/YY"
                        maxLength="5"
                        className="form-input"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value.replace(/[^\d/]/g, ''))}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="cardCvv">CVV</label>
                      <input
                        id="cardCvv"
                        type="password"
                        placeholder="123"
                        maxLength="3"
                        className="form-input"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Optional delivery requirements */}
          <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 600, marginBottom: '20px' }}>
              Delivery Instructions (Optional)
            </h2>
            <div className="form-group">
              <label className="form-label" htmlFor="requirements">Specific instructions or custom product notes</label>
              <textarea
                id="requirements"
                rows="3"
                placeholder="E.g., Leave package at reception, wrap in bubble wrap, etc."
                className="form-input"
                value={productRequirements}
                onChange={(e) => setProductRequirements(e.target.value)}
                maxLength="1000"
                style={{ resize: 'vertical' }}
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                {productRequirements.length}/1000 characters
              </span>
            </div>
          </div>

        </div>

        {/* Right Column: Checkout Summary & Total */}
        <div className="glass-card" style={{
          padding: '24px',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '380px',
          marginLeft: 'auto',
          height: 'fit-content'
        }}>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '20px', fontWeight: 600 }}>
            Your Order
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '20px', maxHeight: '240px', overflowY: 'auto' }}>
            {cart.products?.map((item) => {
              const product = item.productId;
              if (!product) return null;
              const finalPrice = product.discount > 0 ? product.price - (product.price * product.discount) / 100 : product.price;

              return (
                <div key={`${product._id}-${item.size || ''}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>
                    {product.name} {item.size && `(${item.size})`} <strong style={{ color: 'var(--text-primary)' }}>x{item.quantity}</strong>
                  </span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    ${(finalPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', marginBottom: '20px' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Shipping cost</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>Total Amount</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
                ${totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '1rem' }}
          >
            {submitting ? 'Processing Order...' : 'Place Order'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default CheckoutPage;
