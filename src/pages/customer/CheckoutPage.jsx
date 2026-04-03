import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

const inputStyle = {
  width: '100%',
  backgroundColor: '#E8E8D8',
  border: '1px solid #C8C8B4',
  padding: '10px 12px',
  fontSize: '13px',
  color: '#323232',
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: '11px',
  color: '#6B6B5A',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  display: 'block',
  marginBottom: '6px',
};

const sectionCard = {
  backgroundColor: '#E8E8D8',
  border: '1px solid #C8C8B4',
  padding: '28px',
  marginBottom: '24px',
};

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedIds = location.state?.selectedIds ?? [];

  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);

  // If no items were passed, send them back to cart
  useEffect(() => {
    if (selectedIds.length === 0) {
      navigate('/cart', { replace: true });
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cartRes, addrRes] = await Promise.all([
          api.get('/cart'),
          api.get('/addresses'),
        ]);

        // Filter only the selected items
        const selected = cartRes.data.items.filter(item =>
          selectedIds.includes(item.id)
        );
        setCartItems(selected);

        setAddresses(addrRes.data);

        // Pre-select the default address if one exists
        const defaultAddr = addrRes.data.find(a => a.isDefault);
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
      } catch (err) {
        console.error('Failed to load checkout data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.variant?.price) * item.quantity, 0
  );

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      setError('Please select a delivery address.');
      return;
    }

    setPlacing(true);
    setError(null);

    try {
      console.log('Step 1: Creating order...');
      const orderRes = await api.post('/orders', {
        cartItemIds: selectedIds,
        addressId: selectedAddressId,
      });
      const order = orderRes.data;
      console.log('Step 1 done. Order ID:', order.id);

      console.log('Step 2: Creating checkout session...');
      const checkoutRes = await api.post('/payments/create-checkout', {
        orderId: order.id,
      });
      console.log('Step 2 done. Checkout URL:', checkoutRes.data.checkoutUrl);

      console.log('Step 3: Redirecting...');
      window.location.href = checkoutRes.data.checkoutUrl;

    } catch (err) {
      console.error('Error:', err.response?.data ?? err.message);
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      setPlacing(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading checkout...</p>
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
          Checkout
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}
          className="checkout-grid">

          {/* Left column */}
          <div>
            {/* Delivery Address */}
            <div style={sectionCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontSize: '14px', fontWeight: '700', color: '#323232', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Delivery Address
                </h2>
                <button
                  onClick={() => navigate('/profile', { state: { tab: 'addresses' } })}
                  style={{
                    background: 'none', border: 'none',
                    color: '#6B6B5A', fontSize: '12px',
                    cursor: 'pointer', fontFamily: 'inherit',
                    letterSpacing: '0.04em', textDecoration: 'underline',
                  }}
                >
                  Manage Addresses
                </button>
              </div>

              {addresses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '24px 0' }}>
                  <p style={{ color: '#9B9B8A', fontSize: '13px', marginBottom: '16px' }}>
                    You have no saved addresses.
                  </p>
                  <button
                    onClick={() => navigate('/profile')}
                    style={{
                      backgroundColor: '#323232', color: '#DDDDCC',
                      border: 'none', padding: '10px 24px',
                      fontSize: '12px', fontWeight: '600',
                      letterSpacing: '0.08em', textTransform: 'uppercase',
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}
                  >
                    Add an Address
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {addresses.map(addr => (
                    <label
                      key={addr.id}
                      style={{
                        display: 'flex', gap: '14px', alignItems: 'flex-start',
                        padding: '16px',
                        border: '1px solid',
                        borderColor: selectedAddressId === addr.id ? '#323232' : '#C8C8B4',
                        backgroundColor: selectedAddressId === addr.id ? '#DEDED0' : 'transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                      }}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        style={{ marginTop: '2px', accentColor: '#323232' }}
                      />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <p style={{ fontWeight: '700', color: '#323232', fontSize: '13px' }}>
                            {addr.fullName}
                          </p>
                          {addr.isDefault && (
                            <span style={{
                              backgroundColor: '#323232', color: '#DDDDCC',
                              fontSize: '9px', fontWeight: '700',
                              letterSpacing: '0.08em', textTransform: 'uppercase',
                              padding: '2px 6px',
                            }}>
                              Default
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '12px', color: '#6B6B5A', lineHeight: '1.6' }}>
                          {addr.street}, {addr.city}, {addr.province} {addr.postalCode}
                        </p>
                        <p style={{ fontSize: '12px', color: '#6B6B5A' }}>{addr.phone}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Order Items */}
            <div style={sectionCard}>
              <h2 style={{ fontSize: '14px', fontWeight: '700', color: '#323232', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '20px' }}>
                Order Items ({cartItems.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {cartItems.map(item => (
                  <div key={item.id} style={{
                    display: 'flex', gap: '14px', alignItems: 'center',
                    paddingBottom: '16px', borderBottom: '1px solid #D4D4C4',
                  }}>
                    {/* Image */}
                    <div style={{
                      width: '60px', height: '60px', flexShrink: 0,
                      backgroundColor: '#D4D4C4', overflow: 'hidden',
                    }}>
                      {item.variant?.product?.images?.[0] ? (
                        <img
                          src={item.variant.product.images[0].url}
                          alt={item.variant.product.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: '10px', color: '#9B9B8A' }}>No img</span>
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: '600', color: '#323232', fontSize: '13px', marginBottom: '2px' }}>
                        {item.variant?.product?.name}
                      </p>
                      <p style={{ fontSize: '12px', color: '#6B6B5A' }}>
                        {item.variant?.name} × {item.quantity}
                      </p>
                    </div>
                    {/* Price */}
                    <p style={{ fontWeight: '700', color: '#323232', fontSize: '13px', flexShrink: 0 }}>
                      ₱{(Number(item.variant?.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column — Order Summary */}
          <div style={{ ...sectionCard, position: 'sticky', top: '80px' }}>
            <h2 style={{ fontSize: '14px', fontWeight: '700', color: '#323232', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '20px' }}>
              Order Summary
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              {cartItems.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: '#6B6B5A' }}>
                    {item.variant?.product?.name}
                    <span style={{ color: '#9B9B8A' }}> ×{item.quantity}</span>
                  </span>
                  <span style={{ fontSize: '12px', color: '#323232' }}>
                    ₱{(Number(item.variant?.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid #C8C8B4', paddingTop: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', color: '#6B6B5A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Total
                </span>
                <span style={{ fontSize: '22px', fontWeight: '700', color: '#323232' }}>
                  ₱{total.toFixed(2)}
                </span>
              </div>
            </div>

            {error && (
              <p style={{ fontSize: '12px', color: '#8B2020', marginBottom: '12px' }}>{error}</p>
            )}

            <button
              onClick={handlePlaceOrder}
              disabled={placing || addresses.length === 0}
              style={{
                width: '100%',
                backgroundColor: placing || addresses.length === 0 ? '#C8C8B4' : '#323232',
                color: placing || addresses.length === 0 ? '#9B9B8A' : '#DDDDCC',
                border: 'none', padding: '14px',
                fontSize: '13px', fontWeight: '600',
                letterSpacing: '0.08em', textTransform: 'uppercase',
                cursor: placing || addresses.length === 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={e => { if (!placing && addresses.length > 0) e.target.style.backgroundColor = '#1a1a1a'; }}
              onMouseLeave={e => { if (!placing && addresses.length > 0) e.target.style.backgroundColor = '#323232'; }}
            >
              {placing ? 'Placing Order...' : 'Place Order & Pay'}
            </button>

            <p style={{ fontSize: '11px', color: '#9B9B8A', marginTop: '12px', textAlign: 'center' }}>
              You will be redirected to the payment page after placing your order.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}