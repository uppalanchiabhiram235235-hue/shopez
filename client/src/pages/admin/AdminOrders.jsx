import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { Search, Eye, Filter, CheckCircle, AlertCircle, ChevronDown, ChevronUp, Calendar } from 'lucide-react';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtering & Pagination State
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Expand Row details
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  // Status transitions indicators
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10
      };
      if (statusFilter) params.status = statusFilter;
      if (searchQuery) params.search = searchQuery;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await api.get('/admin/orders', { params });
      setOrders(res.data.data || []);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Error fetching admin orders:', err);
      setError('Failed to fetch orders database.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, searchQuery, startDate, endDate]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [statusFilter, searchQuery, startDate, endDate]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingOrderId(orderId);
    setError('');
    setSuccess('');

    try {
      await api.put(`/admin/orders/${orderId}/status`, { status: nextStatus });
      setSuccess(`Order ${orderId} updated to ${nextStatus} successfully!`);
      // Update local state instead of doing full reload
      setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, status: nextStatus } : o));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Status transition failure:', err);
      setError(err.response?.data?.error || 'Invalid status transition.');
      setTimeout(() => setError(''), 4000);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const toggleRowExpand = (orderId) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(orderId);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', textAlign: 'left' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)' }}>Customer Orders Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Fulfill client orders and validate shipping statuses</p>
      </div>

      {/* Messages */}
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

      {/* Advanced Filter Bar Panel */}
      <div className="glass-card" style={{ padding: '20px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
          <Filter size={18} color="var(--primary)" />
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Search and Filters</span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px'
        }}>
          {/* Keyword Search */}
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Search by Order ID or Email..."
              className="form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '40px', background: 'var(--bg-primary)' }}
            />
            <Search size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="form-input"
            style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          {/* Start Date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>From:</span>
            <input
              type="date"
              className="form-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ background: 'var(--bg-secondary)' }}
            />
          </div>

          {/* End Date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>To:</span>
            <input
              type="date"
              className="form-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={{ background: 'var(--bg-secondary)' }}
            />
          </div>
        </div>
      </div>

      {/* Orders Table Database */}
      {loading && orders.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="spinner"></div>
        </div>
      ) : orders.length > 0 ? (
        <div className="glass-card" style={{ overflowX: 'auto', borderRadius: 'var(--radius-lg)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                <th style={{ padding: '16px', width: '40px' }}></th>
                <th style={{ padding: '16px' }}>Order ID</th>
                <th style={{ padding: '16px' }}>Customer Email</th>
                <th style={{ padding: '16px' }}>Date</th>
                <th style={{ padding: '16px' }}>Total Amount</th>
                <th style={{ padding: '16px' }}>Current Status</th>
                <th style={{ padding: '16px', textAlign: 'center' }}>Modify Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => {
                const isExpanded = expandedOrderId === ord.orderId;
                return (
                  <React.Fragment key={ord.orderId}>
                    <tr style={{
                      borderBottom: isExpanded ? 'none' : '1px solid var(--border-color)',
                      background: isExpanded ? 'rgba(99, 102, 241, 0.02)' : 'transparent',
                      transition: 'background 0.2s'
                    }}>
                      {/* Accordion Expand Trigger */}
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <button onClick={() => toggleRowExpand(ord.orderId)} style={{ color: 'var(--text-secondary)' }}>
                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                      </td>

                      {/* ID */}
                      <td style={{ padding: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {ord.orderId}
                      </td>

                      {/* Customer Email */}
                      <td style={{ padding: '16px' }}>
                        {ord.userId?.email || 'Guest User'}
                      </td>

                      {/* Date */}
                      <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                        {new Date(ord.createdAt).toLocaleDateString()}
                      </td>

                      {/* Total */}
                      <td style={{ padding: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        ${ord.totalAmount.toFixed(2)}
                      </td>

                      {/* Status badge */}
                      <td style={{ padding: '16px' }}>
                        <span className={`badge ${ord.status === 'delivered' ? 'badge-success' : ord.status === 'cancelled' ? 'badge-danger' : 'badge-warning'}`}>
                          {ord.status}
                        </span>
                      </td>

                      {/* Modify Status drop menu */}
                      <td style={{ padding: '16px', textAlign: 'center' }}>
                        <select
                          disabled={updatingOrderId === ord.orderId}
                          value={ord.status}
                          onChange={(e) => handleStatusChange(ord.orderId, e.target.value)}
                          className="form-input"
                          style={{
                            padding: '4px 8px',
                            fontSize: '0.8rem',
                            width: '120px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-secondary)',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)'
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>

                    {/* Accordion Expanded Detail Area */}
                    {isExpanded && (
                      <tr style={{ borderBottom: '1px solid var(--border-color)', background: 'rgba(99, 102, 241, 0.02)' }}>
                        <td colSpan="7" style={{ padding: '0 24px 24px 72px' }}>
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: '2fr 1fr',
                            gap: '30px',
                            background: 'var(--bg-secondary)',
                            border: '1px dashed var(--border-color)',
                            padding: '20px',
                            borderRadius: 'var(--radius-md)'
                          }}>
                            {/* Left details panel: products line list */}
                            <div>
                              <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>Ordered Items</h4>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {ord.products?.map((prod, pIdx) => (
                                  <div key={pIdx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>
                                      {prod.name} <strong style={{ color: 'var(--text-primary)' }}>x{prod.quantity}</strong>
                                    </span>
                                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                      ${(prod.price * prod.quantity).toFixed(2)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                              
                              {/* Special Requirements */}
                              {ord.productRequirements && (
                                <div style={{ marginTop: '15px' }}>
                                  <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '4px', fontSize: '0.85rem' }}>Custom Instructions</h4>
                                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                                    "{ord.productRequirements}"
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Right details panel: shipping and payment */}
                            <div style={{ fontSize: '0.85rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
                              <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: '12px', fontSize: '0.9rem' }}>Delivery Info</h4>
                              {ord.shippingAddress ? (
                                <div style={{ color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                                  <p>{ord.shippingAddress.street}</p>
                                  <p>{ord.shippingAddress.city}, {ord.shippingAddress.state} {ord.shippingAddress.postalCode}</p>
                                  <p>{ord.shippingAddress.country}</p>
                                </div>
                              ) : (
                                <p style={{ color: 'var(--text-muted)' }}>No Address Recorded</p>
                              )}
                              
                              <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, margin: '15px 0 6px', fontSize: '0.9rem' }}>Payment Info</h4>
                              <p style={{ color: 'var(--text-secondary)' }}>
                                Method: <strong>{ord.paymentMethod}</strong>
                              </p>
                              <p style={{ color: 'var(--text-secondary)' }}>
                                Payment Status: <strong style={{ color: 'var(--text-primary)' }}>{ord.paymentStatus}</strong>
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '60px 20px', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
          <h3>No Orders Found</h3>
          <p style={{ color: 'var(--text-secondary)' }}>We couldn't find any user orders under the selected criteria.</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', alignItems: 'center' }}>
          <button disabled={page === 1} onClick={() => setPage(p => Math.max(p - 1, 1))} className="btn btn-secondary btn-sm">
            Prev
          </button>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Page <strong style={{ color: 'var(--text-primary)' }}>{page}</strong> of {totalPages}
          </span>
          <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(p + 1, totalPages))} className="btn btn-secondary btn-sm">
            Next
          </button>
        </div>
      )}

    </div>
  );
};

export default AdminOrders;
