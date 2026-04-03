import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

const Badge = ({ label, colors }) => (
  <span style={{
    backgroundColor: colors.bg,
    color: colors.color,
    fontSize: '10px',
    fontWeight: '700',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    padding: '3px 8px',
    display: 'inline-block',
  }}>
    {label}
  </span>
);

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/orders')
      .then(res => setOrders(res.data))
      .catch(err => console.error('Failed to load orders', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading orders...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container-sm" style={{ maxWidth: '820px' }}>
        <h1 style={{
          fontSize: '28px', fontWeight: '700', color: '#323232',
          marginBottom: '32px', letterSpacing: '-0.02em',
        }}>
          My Orders
        </h1>

        {orders.length === 0 ? (
          <div style={{
            backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
            padding: '60px', textAlign: 'center',
          }}>
            <p style={{ color: '#6B6B5A', marginBottom: '20px', fontSize: '14px' }}>
              You have no orders yet.
            </p>
            <button
              onClick={() => navigate('/store')}
              style={{
                backgroundColor: '#323232', color: '#DDDDCC',
                border: 'none', padding: '12px 28px',
                fontSize: '12px', fontWeight: '600',
                letterSpacing: '0.08em', textTransform: 'uppercase',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
              onMouseEnter={e => e.target.style.backgroundColor = '#1a1a1a'}
              onMouseLeave={e => e.target.style.backgroundColor = '#323232'}
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {orders.map(order => (
              <div
                key={order.id}
                onClick={() => navigate(`/orders/${order.id}`)}
                style={{
                  backgroundColor: '#E8E8D8',
                  border: '1px solid #C8C8B4',
                  padding: '20px 24px',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#323232'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#C8C8B4'}
              >
                {/* Top row */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'flex-start', marginBottom: '14px',
                  flexWrap: 'wrap', gap: '8px',
                }}>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: '#323232', marginBottom: '4px' }}>
                      Order #{order.id.slice(-8).toUpperCase()}
                    </p>
                    <p style={{ fontSize: '11px', color: '#9B9B8A' }}>
                      {new Date(order.createdAt).toLocaleDateString('en-PH', {
                        year: 'numeric', month: 'long', day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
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

                {/* Items preview */}
                <div style={{
                  display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap',
                }}>
                  {order.items.slice(0, 4).map(item => (
                    <div key={item.id} style={{
                      width: '48px', height: '48px',
                      backgroundColor: '#D4D4C4', overflow: 'hidden', flexShrink: 0,
                    }}>
                      {item.variant?.product?.images?.[0] ? (
                        <img
                          src={item.variant.product.images[0].url}
                          alt={item.variant.product.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : null}
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div style={{
                      width: '48px', height: '48px',
                      backgroundColor: '#D4D4C4',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span style={{ fontSize: '11px', color: '#6B6B5A' }}>
                        +{order.items.length - 4}
                      </span>
                    </div>
                  )}
                </div>

                {/* Bottom row */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span style={{ fontSize: '12px', color: '#6B6B5A' }}>
                    {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                  </span>
                  <span style={{ fontSize: '16px', fontWeight: '700', color: '#323232' }}>
                    ₱{Number(order.totalAmount).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}