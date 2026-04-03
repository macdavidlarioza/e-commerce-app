import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../api/axios';

const statusColors = {
  PENDING:   { bg: '#F5F0DC', color: '#8B6914' },
  CONFIRMED: { bg: '#DCF0E0', color: '#2A6B3C' },
  SHIPPED:   { bg: '#DCE8F0', color: '#1A4B6B' },
  DELIVERED: { bg: '#E0E0D4', color: '#323232' },
  CANCELLED: { bg: '#F0DCDC', color: '#8B2020' },
};

const paymentColors = {
  UNPAID:   { bg: '#F0DCDC', color: '#8B2020' },
  PAID:     { bg: '#DCF0E0', color: '#2A6B3C' },
  REFUNDED: { bg: '#E0E0D4', color: '#323232' },
};

const Badge = ({ label, colors }) => (
  <span style={{
    backgroundColor: colors.bg, color: colors.color,
    fontSize: '10px', fontWeight: '700',
    letterSpacing: '0.08em', textTransform: 'uppercase',
    padding: '3px 8px', display: 'inline-block', whiteSpace: 'nowrap',
  }}>
    {label}
  </span>
);

const STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState({});

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/admin/all');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    setStatusMsg(prev => ({ ...prev, [orderId]: null }));
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setStatusMsg(prev => ({ ...prev, [orderId]: { type: 'success', text: 'Status updated.' } }));
      fetchOrders();
    } catch (err) {
      setStatusMsg(prev => ({
        ...prev,
        [orderId]: { type: 'error', text: err.response?.data?.message || 'Failed to update.' },
      }));
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  if (loading) return (
    <AdminLayout>
      <div style={{ padding: '48px 32px', color: '#6B6B5A' }}>Loading orders...</div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div style={{ padding: '40px 32px', maxWidth: '1100px' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{
            fontSize: '26px', fontWeight: '700', color: '#323232',
            letterSpacing: '-0.02em', marginBottom: '4px',
          }}>
            Orders
          </h1>
          <p style={{ fontSize: '13px', color: '#6B6B5A' }}>
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} total
          </p>
        </div>

        {orders.length === 0 ? (
          <div style={{
            backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
            padding: '60px', textAlign: 'center',
          }}>
            <p style={{ color: '#9B9B8A', fontSize: '13px' }}>No orders yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {orders.map(order => {
              const isExpanded = expandedId === order.id;
              const msg = statusMsg[order.id];

              return (
                <div key={order.id} style={{
                  backgroundColor: '#E8E8D8',
                  border: '1px solid #C8C8B4',
                  overflow: 'hidden',
                  transition: 'border-color 0.2s',
                }}>

                  {/* Order Row */}
                  <div style={{
                    padding: '18px 24px',
                    display: 'grid',
                    gridTemplateColumns: '1fr 180px 120px 120px 160px 36px',
                    alignItems: 'center',
                    gap: '12px',
                    cursor: 'pointer',
                  }}
                    onClick={() => toggleExpand(order.id)}
                  >
                    {/* Order ID + date */}
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: '700', color: '#323232', marginBottom: '3px' }}>
                        #{order.id.slice(-8).toUpperCase()}
                      </p>
                      <p style={{ fontSize: '11px', color: '#9B9B8A' }}>
                        {new Date(order.createdAt).toLocaleDateString('en-PH', {
                          year: 'numeric', month: 'short', day: 'numeric',
                        })}
                      </p>
                    </div>

                    {/* Customer */}
                    <div>
                      <p style={{ fontSize: '12px', color: '#323232', marginBottom: '2px', fontWeight: '600' }}>
                        {order.user?.firstName} {order.user?.lastName}
                      </p>
                      <p style={{ fontSize: '11px', color: '#9B9B8A', wordBreak: 'break-all' }}>
                        {order.user?.email}
                      </p>
                    </div>

                    {/* Total */}
                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#323232' }}>
                      ₱{Number(order.totalAmount).toFixed(2)}
                    </p>

                    {/* Payment status */}
                    <div>
                      <Badge
                        label={order.paymentStatus}
                        colors={paymentColors[order.paymentStatus] ?? paymentColors.UNPAID}
                      />
                    </div>

                    {/* Order status */}
                    <div>
                      <Badge
                        label={order.status}
                        colors={statusColors[order.status] ?? statusColors.PENDING}
                      />
                    </div>

                    {/* Expand toggle */}
                    <div style={{
                      fontSize: '12px', color: '#9B9B8A',
                      textAlign: 'center', userSelect: 'none',
                      transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s',
                    }}>
                      ▾
                    </div>
                  </div>

                  {/* Expanded Detail */}
                  {isExpanded && (
                    <div style={{
                      borderTop: '1px solid #D4D4C4',
                      padding: '20px 24px',
                      backgroundColor: '#DEDED0',
                    }}>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '24px',
                      }}
                        className="admin-order-detail-grid"
                      >

                        {/* Left — Items */}
                        <div>
                          <p style={{ fontSize: '11px', fontWeight: '700', color: '#6B6B5A', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
                            Items Ordered
                          </p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {order.items.map(item => (
                              <div key={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <div style={{
                                  width: '48px', height: '48px', flexShrink: 0,
                                  backgroundColor: '#C8C8B4', overflow: 'hidden',
                                }}>
                                  {item.variant?.product?.images?.[0] ? (
                                    <img
                                      src={item.variant.product.images[0].url}
                                      alt={item.variant.product.name}
                                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                  ) : null}
                                </div>
                                <div style={{ flex: 1 }}>
                                  <p style={{ fontSize: '12px', fontWeight: '600', color: '#323232', marginBottom: '2px' }}>
                                    {item.variant?.product?.name}
                                  </p>
                                  <p style={{ fontSize: '11px', color: '#6B6B5A' }}>
                                    {item.variant?.name} × {item.quantity}
                                  </p>
                                </div>
                                <p style={{ fontSize: '12px', fontWeight: '700', color: '#323232', flexShrink: 0 }}>
                                  ₱{(Number(item.price) * item.quantity).toFixed(2)}
                                </p>
                              </div>
                            ))}
                          </div>

                          {/* Delivery Address */}
                          <div style={{ marginTop: '20px' }}>
                            <p style={{ fontSize: '11px', fontWeight: '700', color: '#6B6B5A', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>
                              Delivery Address
                            </p>
                            <p style={{ fontSize: '12px', color: '#323232', fontWeight: '600', marginBottom: '2px' }}>
                              {order.address?.fullName}
                            </p>
                            <p style={{ fontSize: '12px', color: '#6B6B5A', lineHeight: '1.7' }}>
                              {order.address?.street}<br />
                              {order.address?.city}, {order.address?.province} {order.address?.postalCode}<br />
                              {order.address?.phone}
                            </p>
                          </div>
                        </div>

                        {/* Right — Status Update */}
                        <div>
                          <p style={{ fontSize: '11px', fontWeight: '700', color: '#6B6B5A', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
                            Update Order Status
                          </p>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {STATUSES.map(status => {
                              const isCurrent = order.status === status;
                              const colors = statusColors[status];
                              return (
                                <button
                                  key={status}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!isCurrent) handleStatusChange(order.id, status);
                                  }}
                                  disabled={isCurrent || updatingId === order.id}
                                  style={{
                                    padding: '10px 16px',
                                    border: '1px solid',
                                    borderColor: isCurrent ? colors.color : '#C8C8B4',
                                    backgroundColor: isCurrent ? colors.bg : 'transparent',
                                    color: isCurrent ? colors.color : '#6B6B5A',
                                    fontSize: '12px',
                                    fontWeight: isCurrent ? '700' : '400',
                                    letterSpacing: '0.06em',
                                    textTransform: 'uppercase',
                                    cursor: isCurrent ? 'default' : 'pointer',
                                    fontFamily: 'inherit',
                                    textAlign: 'left',
                                    opacity: updatingId === order.id && !isCurrent ? 0.5 : 1,
                                    transition: 'all 0.15s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                  }}
                                  onMouseEnter={e => {
                                    if (!isCurrent && updatingId !== order.id) {
                                      e.currentTarget.style.borderColor = '#323232';
                                      e.currentTarget.style.color = '#323232';
                                    }
                                  }}
                                  onMouseLeave={e => {
                                    if (!isCurrent) {
                                      e.currentTarget.style.borderColor = '#C8C8B4';
                                      e.currentTarget.style.color = '#6B6B5A';
                                    }
                                  }}
                                >
                                  {isCurrent && (
                                    <span style={{ fontSize: '10px' }}>●</span>
                                  )}
                                  {status}
                                  {isCurrent && (
                                    <span style={{ fontSize: '10px', marginLeft: 'auto', fontWeight: '400' }}>
                                      Current
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {msg && (
                            <p style={{
                              fontSize: '12px', marginTop: '12px',
                              color: msg.type === 'success' ? '#2A6B3C' : '#8B2020',
                            }}>
                              {msg.text}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}