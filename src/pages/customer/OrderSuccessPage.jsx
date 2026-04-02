import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

export default function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('order_id');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      navigate('/', { replace: true });
      return;
    }
    api.get(`/orders/${orderId}`)
      .then(res => setOrder(res.data))
      .catch(() => navigate('/', { replace: true }))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container-sm" style={{ maxWidth: '560px', textAlign: 'center' }}>
        {/* Success icon */}
        <div style={{
          width: '64px', height: '64px',
          backgroundColor: '#2A6B3C',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
        }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M5 13L9 17L19 7" stroke="#DDDDCC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h1 style={{
          fontSize: '28px', fontWeight: '700', color: '#323232',
          marginBottom: '12px', letterSpacing: '-0.02em',
        }}>
          Order Placed!
        </h1>
        <p style={{ fontSize: '14px', color: '#6B6B5A', marginBottom: '8px' }}>
          Thank you for your purchase.
        </p>
        {order && (
          <p style={{ fontSize: '12px', color: '#9B9B8A', marginBottom: '32px' }}>
            Order #{order.id.slice(-8).toUpperCase()} · ₱{Number(order.totalAmount).toFixed(2)}
          </p>
        )}

        <div style={{
          backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
          padding: '24px', marginBottom: '24px', textAlign: 'left',
        }}>
          <p style={{ fontSize: '12px', color: '#6B6B5A', lineHeight: '1.8' }}>
            Your order is now <strong style={{ color: '#323232' }}>pending payment confirmation</strong>.
            Once PayMongo confirms your payment, your order status will update to <strong style={{ color: '#323232' }}>Confirmed</strong>.
            You can track your order in <strong style={{ color: '#323232' }}>My Orders</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/store" style={{
            backgroundColor: '#323232', color: '#DDDDCC',
            border: 'none', padding: '12px 28px',
            fontSize: '12px', fontWeight: '600',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            textDecoration: 'none', fontFamily: 'inherit',
            display: 'inline-block',
          }}>
            Continue Shopping
          </Link>
          <Link to="/orders" style={{
            backgroundColor: 'transparent', color: '#323232',
            border: '1px solid #C8C8B4', padding: '12px 28px',
            fontSize: '12px', fontWeight: '600',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            textDecoration: 'none', fontFamily: 'inherit',
            display: 'inline-block',
          }}>
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}