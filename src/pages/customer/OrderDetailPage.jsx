import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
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

const STEPS = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

const Badge = ({ label, colors }) => (
  <span style={{
    backgroundColor: colors.bg, color: colors.color,
    fontSize: '10px', fontWeight: '700',
    letterSpacing: '0.08em', textTransform: 'uppercase',
    padding: '3px 8px', display: 'inline-block',
  }}>
    {label}
  </span>
);

const StatusTracker = ({ status }) => {
  const isCancelled = status === 'CANCELLED';
  const currentIndex = STEPS.indexOf(status);

  if (isCancelled) return (
    <div style={{
      backgroundColor: '#F0DCDC', border: '1px solid #D4A0A0',
      padding: '16px 20px', textAlign: 'center',
    }}>
      <p style={{ color: '#8B2020', fontSize: '13px', fontWeight: '700', letterSpacing: '0.04em' }}>
        This order has been cancelled.
      </p>
    </div>
  );

  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {STEPS.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const isLast = index === STEPS.length - 1;

          return (
            <div key={step} style={{ display: 'flex', alignItems: 'center', flex: isLast ? 0 : 1 }}>
              {/* Circle */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width: '28px', height: '28px',
                  backgroundColor: isCompleted ? '#323232' : '#C8C8B4',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0, transition: 'background-color 0.3s',
                }}>
                  {isCompleted ? (
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                      <path d="M1 5L4.5 8.5L11 1" stroke="#DDDDCC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <div style={{ width: '8px', height: '8px', backgroundColor: '#E8E8D8' }} />
                  )}
                </div>
                <span style={{
                  fontSize: '10px', color: isCompleted ? '#323232' : '#9B9B8A',
                  fontWeight: isCompleted ? '700' : '400',
                  letterSpacing: '0.04em', textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}>
                  {step}
                </span>
              </div>

              {/* Line */}
              {!isLast && (
                <div style={{
                  flex: 1, height: '2px',
                  backgroundColor: index < currentIndex ? '#323232' : '#C8C8B4',
                  margin: '0 4px', marginBottom: '22px',
                  transition: 'background-color 0.3s',
                }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(res => setOrder(res.data))
      .catch(() => navigate('/orders', { replace: true }))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading order...</p>
    </div>
  );

  if (!order) return null;

  const sectionCard = {
    backgroundColor: '#E8E8D8',
    border: '1px solid #C8C8B4',
    padding: '24px 28px',
    marginBottom: '16px',
  };

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container-sm" style={{ maxWidth: '720px' }}>

        {/* Header */}
        <div style={{ marginBottom: '28px' }}>
          <button
            onClick={() => navigate('/orders')}
            style={{
              background: 'none', border: 'none', color: '#6B6B5A',
              fontSize: '12px', cursor: 'pointer', fontFamily: 'inherit',
              letterSpacing: '0.04em', padding: 0, marginBottom: '16px',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#323232'}
            onMouseLeave={e => e.currentTarget.style.color = '#6B6B5A'}
          >
            ← Back to Orders
          </button>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#323232', letterSpacing: '-0.02em', marginBottom: '4px' }}>
                Order #{order.id.slice(-8).toUpperCase()}
              </h1>
              <p style={{ fontSize: '12px', color: '#9B9B8A' }}>
                Placed on {new Date(order.createdAt).toLocaleDateString('en-PH', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <Badge
                label={order.status}
                colors={statusColors[order.status] ?? statusColors.PENDING}
              />
              <Badge
                label={order.paymentStatus}
                colors={paymentColors[order.paymentStatus] ?? paymentColors.UNPAID}
              />
            </div>
          </div>
        </div>

        {/* Status Tracker */}
        <div style={sectionCard}>
          <h2 style={{ fontSize: '13px', fontWeight: '700', color: '#323232', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '20px' }}>
            Order Status
          </h2>
          <StatusTracker status={order.status} />
        </div>

        {/* Order Items */}
        <div style={sectionCard}>
          <h2 style={{ fontSize: '13px', fontWeight: '700', color: '#323232', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '20px' }}>
            Items Ordered
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {order.items.map(item => (
              <div key={item.id} style={{
                display: 'flex', gap: '14px', alignItems: 'center',
                paddingBottom: '16px', borderBottom: '1px solid #D4D4C4',
              }}>
                <div style={{
                  width: '64px', height: '64px', flexShrink: 0,
                  backgroundColor: '#D4D4C4', overflow: 'hidden',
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
                  <p style={{ fontWeight: '600', color: '#323232', fontSize: '13px', marginBottom: '2px' }}>
                    {item.variant?.product?.name}
                  </p>
                  <p style={{ fontSize: '12px', color: '#6B6B5A', marginBottom: '2px' }}>
                    {item.variant?.name}
                  </p>
                  <p style={{ fontSize: '12px', color: '#9B9B8A' }}>
                    ₱{Number(item.price).toFixed(2)} × {item.quantity}
                  </p>
                </div>
                <p style={{ fontWeight: '700', color: '#323232', fontSize: '13px', flexShrink: 0 }}>
                  ₱{(Number(item.price) * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Total */}
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginTop: '16px', paddingTop: '16px',
            borderTop: '1px solid #C8C8B4',
          }}>
            <span style={{ fontSize: '13px', color: '#6B6B5A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total
            </span>
            <span style={{ fontSize: '20px', fontWeight: '700', color: '#323232' }}>
              ₱{Number(order.totalAmount).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Delivery Address */}
        <div style={sectionCard}>
          <h2 style={{ fontSize: '13px', fontWeight: '700', color: '#323232', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '16px' }}>
            Delivery Address
          </h2>
          <p style={{ fontWeight: '700', color: '#323232', fontSize: '13px', marginBottom: '6px' }}>
            {order.address?.fullName}
          </p>
          <p style={{ fontSize: '13px', color: '#6B6B5A', lineHeight: '1.7' }}>
            {order.address?.street}<br />
            {order.address?.city}, {order.address?.province} {order.address?.postalCode}<br />
            {order.address?.phone}
          </p>
        </div>

      </div>
    </div>
  );
}