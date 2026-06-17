import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { DollarSign, ShoppingCart, Users, Package, RefreshCw, BarChart2, TrendingUp, Compass } from 'lucide-react';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [period, setPeriod] = useState('monthly');
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/analytics', { params: { period } });
      setAnalytics(response.data.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  if (loading && !analytics) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  const { metrics = {}, revenueByPeriod = [], topProducts = [], orderCounts = {} } = analytics || {};

  // Find max revenue value to scale CSS chart bars
  const maxPeriodRevenue = revenueByPeriod.length > 0 
    ? Math.max(...revenueByPeriod.map(r => r.revenue)) 
    : 1;

  // Find max product quantity sold to scale top products chart
  const maxQtySold = topProducts.length > 0
    ? Math.max(...topProducts.map(p => p.quantitySold))
    : 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      {/* Header Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Analytics Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Real-time business performance metrics</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {/* Period Selection */}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="form-input"
            style={{
              padding: '8px 12px',
              fontSize: '0.85rem',
              width: '140px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)'
            }}
          >
            <option value="daily">Daily View</option>
            <option value="weekly">Weekly View</option>
            <option value="monthly">Monthly View</option>
          </select>

          {/* Sync Button */}
          <button onClick={fetchAnalytics} className="btn btn-secondary btn-sm" style={{ display: 'flex', gap: '6px' }}>
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Analytics KPI Metrics Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px'
      }}>
        {/* Card 1: Revenue */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Revenue</span>
            <h2 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>${(metrics.totalRevenue || 0).toFixed(2)}</h2>
          </div>
          <div style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
            <DollarSign size={24} />
          </div>
        </div>

        {/* Card 2: Orders */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Completed Orders</span>
            <h2 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>{metrics.totalOrders || 0}</h2>
          </div>
          <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
            <ShoppingCart size={24} />
          </div>
        </div>

        {/* Card 3: Users */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Registered Users</span>
            <h2 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>{metrics.totalUsers || 0}</h2>
          </div>
          <div style={{ background: 'rgba(217, 70, 239, 0.15)', color: 'var(--secondary)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
            <Users size={24} />
          </div>
        </div>

        {/* Card 4: Catalog */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Product Catalog</span>
            <h2 style={{ fontSize: '1.8rem', marginTop: '4px', fontWeight: 800 }}>{metrics.totalProducts || 0}</h2>
          </div>
          <div style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
            <Package size={24} />
          </div>
        </div>
      </div>

      {/* Grid 2: Charts Area */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '30px',
        /* Responsive dashboard */
        lg: '1.5fr 1fr'
      }}>
        {/* Left Column: Revenue Period trend */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '25px' }}>
            <TrendingUp size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 600 }}>Revenue Trends ({period})</h3>
          </div>

          {revenueByPeriod.length > 0 ? (
            /* Sleek CSS Bar Graph */
            <div style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              height: '220px',
              gap: '15px',
              paddingTop: '20px',
              borderBottom: '1px solid var(--border-color)'
            }}>
              {revenueByPeriod.map((r) => {
                const heightPercentage = Math.max(10, (r.revenue / maxPeriodRevenue) * 100);
                return (
                  <div key={r._id} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    gap: '8px'
                  }}>
                    {/* Tooltip value */}
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      ${r.revenue.toFixed(0)}
                    </span>
                    {/* Bar */}
                    <div style={{
                      width: '100%',
                      maxWidth: '45px',
                      height: `${heightPercentage}px`,
                      background: 'var(--accent-gradient)',
                      borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                      boxShadow: '0 4px 10px rgba(99, 102, 241, 0.2)',
                      transition: 'height 0.5s ease-out'
                    }} />
                    {/* Date label */}
                    <span style={{
                      fontSize: '0.7rem',
                      color: 'var(--text-muted)',
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      maxWidth: '60px'
                    }}>
                      {r._id}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', flexGrow: 1, alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', height: '220px' }}>
              No sales recorded for this period.
            </div>
          )}
        </div>

        {/* Right Column: Order Status distribution */}
        <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '25px' }}>
            <Compass size={18} color="var(--primary)" />
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 600 }}>Order Status Distribution</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { id: 'pending', label: 'Pending / Unprocessed', color: 'var(--warning)', bg: 'var(--warning-light)' },
              { id: 'processing', label: 'Processing', color: 'var(--primary)', bg: 'var(--primary-light)' },
              { id: 'shipped', label: 'Shipped', color: 'var(--secondary)', bg: 'rgba(217, 70, 239, 0.1)' },
              { id: 'delivered', label: 'Delivered', color: 'var(--success)', bg: 'var(--success-light)' },
              { id: 'cancelled', label: 'Cancelled', color: 'var(--error)', bg: 'var(--error-light)' }
            ].map((st) => {
              const count = orderCounts[st.id] || 0;
              const total = Object.values(orderCounts).reduce((a, b) => a + b, 0) || 1;
              const percent = (count / total) * 100;

              return (
                <div key={st.id} style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{st.label}</span>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{count}</span>
                  </div>
                  
                  {/* Progress track */}
                  <div style={{
                    width: '100%',
                    height: '8px',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-full)',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${percent}%`,
                      height: '100%',
                      background: st.color,
                      borderRadius: 'var(--radius-full)',
                      transition: 'width 0.5s ease-out'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section 3: Best Sellers list */}
      <div className="glass-card" style={{ padding: '24px', borderRadius: 'var(--radius-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '25px' }}>
          <BarChart2 size={18} color="var(--primary)" />
          <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: 600 }}>Top Selling Products</h3>
        </div>

        {topProducts.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {topProducts.map((prod, index) => {
              const percent = (prod.quantitySold / maxQtySold) * 100;
              return (
                <div key={prod._id} style={{
                  display: 'grid',
                  gridTemplateColumns: '40px 1.5fr 3fr 1fr',
                  alignItems: 'center',
                  gap: '15px'
                }}>
                  {/* Rank */}
                  <span style={{ fontWeight: 800, color: 'var(--text-muted)', fontSize: '1.1rem' }}>
                    #{index + 1}
                  </span>

                  {/* Name */}
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {prod.name || `Product ID: ${prod._id}`}
                  </span>

                  {/* Volume visual bar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      flex: 1,
                      height: '10px',
                      background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-full)',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${percent}%`,
                        height: '100%',
                        background: 'var(--accent-gradient)',
                        borderRadius: 'var(--radius-full)'
                      }} />
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500, minWidth: '60px' }}>
                      {prod.quantitySold} sold
                    </span>
                  </div>

                  {/* Revenue generated */}
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem', textAlign: 'right' }}>
                    ${prod.revenue.toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ padding: '30px 10px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No sales records available yet.
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminAnalytics;
