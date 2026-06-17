import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={{
      background: 'var(--bg-secondary)',
      borderTop: '1px solid var(--border-color)',
      padding: '40px 0 20px',
      marginTop: 'auto',
      fontSize: '0.9rem',
      color: 'var(--text-secondary)'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '30px',
          marginBottom: '30px',
          textAlign: 'left'
        }}>
          <div>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.2rem',
              marginBottom: '15px',
              color: 'var(--text-primary)'
            }}>
              ShopEZ
            </h3>
            <p style={{ lineHeight: '1.6' }}>
              Your ultimate destination for premium products. Experience easy shopping, swift delivery, and exceptional customer service.
            </p>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '15px', fontWeight: 600 }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li><Link to="/">Browse Products</Link></li>
              <li><Link to="/cart">Your Shopping Cart</Link></li>
              <li><Link to="/profile">My Account</Link></li>
              <li><Link to="/admin" style={{ opacity: 0.8, color: 'var(--text-secondary)' }}>Admin Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '15px', fontWeight: 600 }}>Customer Support</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li><span style={{ cursor: 'pointer' }}>FAQ</span></li>
              <li><span style={{ cursor: 'pointer' }}>Shipping & Returns</span></li>
              <li><span style={{ cursor: 'pointer' }}>Privacy Policy</span></li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-primary)', marginBottom: '15px', fontWeight: 600 }}>Secure Shopping</h4>
            <p style={{ lineHeight: '1.6' }}>
              Shop with absolute peace of mind. All payments are securely routed and raw credentials are never stored.
            </p>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px'
        }}>
          <p>© {new Date().getFullYear()} ShopEZ. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '15px' }}>
            <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Twitter</span>
            <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Instagram</span>
            <span style={{ cursor: 'pointer', transition: 'color 0.2s' }}>Facebook</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
