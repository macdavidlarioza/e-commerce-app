import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';

export default function CartPage() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { fetchCartCount } = useCart();

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
      fetchCartCount();
    } catch (err) {
      console.error('Failed to load cart', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    try {
      await api.patch(`/cart/${itemId}`, { quantity: newQuantity });
      fetchCart();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update quantity.');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await api.delete(`/cart/${itemId}`);
      fetchCart();
    } catch (err) {
      alert('Failed to remove item.');
    }
  };

  const qtyBtnStyle = {
    backgroundColor: '#E8E8D8',
    border: '1px solid #C8C8B4',
    color: '#323232',
    padding: '6px 12px',
    cursor: 'pointer',
    fontSize: '16px',
    fontFamily: 'inherit',
    transition: 'background-color 0.2s',
  };

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading cart...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '48px 24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#323232', marginBottom: '32px', letterSpacing: '-0.02em' }}>
          Your Cart
        </h1>

        {!cart || cart.items.length === 0 ? (
          <div style={{
            backgroundColor: '#E8E8D8',
            border: '1px solid #C8C8B4',
            padding: '60px',
            textAlign: 'center',
          }}>
            <p style={{ color: '#6B6B5A', marginBottom: '20px' }}>Your cart is empty.</p>
            <button
              onClick={() => navigate('/')}
              style={{
                backgroundColor: '#323232', color: '#DDDDCC',
                border: 'none', padding: '12px 28px',
                fontSize: '13px', fontWeight: '600',
                letterSpacing: '0.08em', textTransform: 'uppercase',
                cursor: 'pointer', fontFamily: 'inherit',
              }}
              onMouseEnter={e => e.target.style.backgroundColor = '#1a1a1a'}
              onMouseLeave={e => e.target.style.backgroundColor = '#323232'}
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Items */}
            {cart.items.map((item) => {
              const stock = item.variant?.inventory?.quantity ?? 0;
              return (
                <div key={item.id} style={{
                  backgroundColor: '#E8E8D8',
                  border: '1px solid #C8C8B4',
                  padding: '20px',
                  display: 'flex',
                  gap: '20px',
                  alignItems: 'center',
                }}>
                  {/* Image */}
                  <div style={{
                    width: '80px', height: '80px',
                    backgroundColor: '#D4D4C4',
                    flexShrink: 0,
                    overflow: 'hidden',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {item.variant?.product?.images?.[0] ? (
                      <img src={item.variant.product.images[0].url} alt={item.variant.product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '11px', color: '#9B9B8A' }}>No img</span>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: '600', color: '#323232', fontSize: '14px', marginBottom: '4px' }}>
                      {item.variant?.product?.name}
                    </p>
                    <p style={{ fontSize: '12px', color: '#6B6B5A', marginBottom: '6px' }}>
                      {item.variant?.name}
                    </p>
                    <p style={{ fontWeight: '700', color: '#323232', fontSize: '14px' }}>
                      ₱{Number(item.variant?.price).toFixed(2)}
                    </p>
                  </div>

                  {/* Quantity */}
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      style={{ ...qtyBtnStyle, opacity: item.quantity <= 1 ? 0.4 : 1, borderRight: 'none' }}
                      onMouseEnter={e => { if (item.quantity > 1) e.target.style.backgroundColor = '#D4D4C4'; }}
                      onMouseLeave={e => e.target.style.backgroundColor = '#E8E8D8'}
                    >−</button>
                    <span style={{
                      padding: '6px 16px', fontSize: '14px',
                      border: '1px solid #C8C8B4',
                      borderLeft: 'none', borderRight: 'none',
                      color: '#323232',
                    }}>{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= stock}
                      style={{ ...qtyBtnStyle, opacity: item.quantity >= stock ? 0.4 : 1, borderLeft: 'none' }}
                      onMouseEnter={e => { if (item.quantity < stock) e.target.style.backgroundColor = '#D4D4C4'; }}
                      onMouseLeave={e => e.target.style.backgroundColor = '#E8E8D8'}
                    >+</button>
                  </div>

                  {/* Subtotal */}
                  <p style={{ fontSize: '14px', fontWeight: '700', color: '#323232', minWidth: '80px', textAlign: 'right' }}>
                    ₱{(Number(item.variant?.price) * item.quantity).toFixed(2)}
                  </p>

                  {/* Remove */}
                  <button
                    onClick={() => handleRemove(item.id)}
                    style={{ background: 'none', border: 'none', color: '#9B9B8A', cursor: 'pointer', fontSize: '16px', marginLeft: '8px' }}
                    onMouseEnter={e => e.target.style.color = '#8B2020'}
                    onMouseLeave={e => e.target.style.color = '#9B9B8A'}
                  >✕</button>
                </div>
              );
            })}

            {/* Summary */}
            <div style={{
              backgroundColor: '#E8E8D8',
              border: '1px solid #C8C8B4',
              padding: '24px',
              marginTop: '8px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <span style={{ fontSize: '13px', color: '#6B6B5A', letterSpacing: '0.04em', textTransform: 'uppercase' }}>Total</span>
                <span style={{ fontSize: '22px', fontWeight: '700', color: '#323232' }}>
                  ₱{Number(cart.total).toFixed(2)}
                </span>
              </div>
              <button
                disabled
                style={{
                  width: '100%',
                  backgroundColor: '#C8C8B4',
                  color: '#9B9B8A',
                  border: 'none',
                  padding: '14px',
                  fontSize: '13px',
                  fontWeight: '600',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'not-allowed',
                  fontFamily: 'inherit',
                }}
              >
                Checkout — Coming Soon
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}