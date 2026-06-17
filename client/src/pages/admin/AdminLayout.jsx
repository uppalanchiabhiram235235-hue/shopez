import React, { useContext } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  BarChart3,
  ShoppingBag,
  FolderOpen,
  Image as ImageIcon,
  CheckSquare,
  ArrowLeft,
  LogOut,
  Settings
} from 'lucide-react';

const AdminLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const menuItems = [
    { path: '/admin', label: 'Analytics', icon: <BarChart3 size={18} /> },
    { path: '/admin/products', label: 'Products', icon: <ShoppingBag size={18} /> },
    { path: '/admin/categories', label: 'Categories', icon: <FolderOpen size={18} /> },
    { path: '/admin/banners', label: 'Home Banners', icon: <ImageIcon size={18} /> },
    { path: '/admin/orders', label: 'Customer Orders', icon: <CheckSquare size={18} /> }
  ];

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      background: 'var(--bg-primary)'
    }}>
      
      {/* Sidebar Panel */}
      <aside className="glass-card" style={{
        width: '260px',
        borderRadius: '0 var(--radius-lg) var(--radius-lg) 0',
        borderLeft: 'none',
        borderTop: 'none',
        borderBottom: 'none',
        background: 'var(--bg-secondary)',
        padding: '30px 15px',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh'
      }}>
        {/* Title */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '35px',
          paddingLeft: '10px'
        }}>
          <Settings size={22} color="var(--secondary)" />
          <h2 style={{
            fontSize: '1.25rem',
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #c084fc 0%, #d946ef 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Admin Panel
          </h2>
        </div>

        {/* Sidebar Menu Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexGrow: 1 }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-secondary)',
                  border: '1px solid',
                  borderColor: isActive ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'white';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = 'var(--text-secondary)';
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Operations */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '20px'
        }}>
          {/* Back to store */}
          <Link to="/" className="btn btn-secondary btn-sm" style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
          }}>
            <ArrowLeft size={16} />
            Back to Shop
          </Link>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="btn btn-danger btn-sm"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Panel Content Wrapper */}
      <main style={{
        flexGrow: 1,
        padding: '40px',
        overflowY: 'auto',
        maxHeight: '100vh'
      }}>
        <Outlet />
      </main>

    </div>
  );
};

export default AdminLayout;
