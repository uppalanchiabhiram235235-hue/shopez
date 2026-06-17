import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { ShoppingCart, User, LogOut, Search, Grid, LayoutDashboard, LogIn } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useContext(AuthContext);
  const { totalItems } = useContext(CartContext);
  const [searchQuery, setSearchQuery] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="glass-card" style={{
      position: 'sticky',
      top: 0,
      zIndex: 100,
      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
      borderTop: 'none',
      borderInline: 'none',
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(20px)',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        height: '70px',
        gap: '20px',
        justifyContent: 'space-between'
      }}>
        {/* Brand Logo */}
        <Link to="/" style={{
          fontFamily: 'var(--font-heading)',
          fontSize: '1.6rem',
          fontWeight: 800,
          background: 'var(--accent-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          ShopEZ
        </Link>

        {/* Search Bar */}
        {!isAdmin && (
          <form onSubmit={handleSearchSubmit} style={{
            display: 'flex',
            alignItems: 'center',
            position: 'relative',
            width: '100%',
            maxWidth: '400px'
          }}>
            <input
              type="text"
              placeholder="Search products..."
              className="form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: '8px 16px 8px 40px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.9rem',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            />
            <Search size={18} style={{
              position: 'absolute',
              left: '14px',
              color: 'var(--text-muted)'
            }} />
          </form>
        )}

        {/* Nav Links & Icons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px'
        }}>
          <Link to="/" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.95rem',
            fontWeight: 500,
            color: location.pathname === '/' ? 'var(--primary)' : 'var(--text-primary)'
          }}>
            <Grid size={18} />
            <span style={{ display: 'none', md: 'inline' }}>Catalog</span>
          </Link>

          {/* User Specific Nav */}
          {isAuthenticated ? (
            <>
              {isAdmin ? (
                <Link to="/admin" style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  color: location.pathname.startsWith('/admin') ? 'var(--secondary)' : 'var(--text-primary)'
                }}>
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <>
                  {/* Shopping Cart Trigger */}
                  <Link to="/cart" style={{
                    display: 'flex',
                    alignItems: 'center',
                    position: 'relative',
                    padding: '6px',
                    color: location.pathname === '/cart' ? 'var(--primary)' : 'var(--text-primary)'
                  }}>
                    <ShoppingCart size={22} />
                    {totalItems > 0 && (
                      <span style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-6px',
                        background: 'var(--accent-gradient)',
                        color: 'white',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        width: '18px',
                        height: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.3)'
                      }}>
                        {totalItems}
                      </span>
                    )}
                  </Link>

                  {/* Profile */}
                  <Link to="/profile" style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.95rem',
                    fontWeight: 500,
                    color: location.pathname === '/profile' ? 'var(--primary)' : 'var(--text-primary)'
                  }}>
                    <User size={18} />
                    <span>{user?.username}</span>
                  </Link>
                </>
              )}

              {/* Logout Button */}
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{
                padding: '6px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(239, 68, 68, 0.05)',
                color: 'var(--error)',
                border: '1px solid rgba(239, 68, 68, 0.15)'
              }}>
                <LogOut size={16} />
                <span style={{ display: 'none', md: 'inline' }}>Logout</span>
              </button>
            </>
          ) : (
            <>
              {/* Not Authenticated */}
              <Link to="/login" className="btn btn-secondary btn-sm" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <LogIn size={16} />
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
