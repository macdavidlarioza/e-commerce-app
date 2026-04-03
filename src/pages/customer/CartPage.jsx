import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';
import ConfirmModal from '../../components/ConfirmModal';

export default function CartPage() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const navigate = useNavigate();
  const { fetchCartCount } = useCart();
  const [removeModal, setRemoveModal] = useState({ open: false, itemId: null });

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
      // Select all items by default
      const allIds = new Set(res.data.items?.map(item => item.id) ?? []);
      setSelectedIds(allIds);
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

  const handleRemove = async () => {
    try {
      await api.delete(`/cart/${removeModal.itemId}`);
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(removeModal.itemId);
        return next;
      });
      setRemoveModal({ open: false, itemId: null });
      fetchCart();
    } catch (err) {
      alert('Failed to remove item.');
    }
  };
  // Selection handlers
  const handleToggleItem = (itemId) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (!cart) return;
    const allIds = cart.items.map(item => item.id);
    const allSelected = allIds.every(id => selectedIds.has(id));
    if (allSelected) {
      // Deselect all
      setSelectedIds(new Set());
    } else {
      // Select all
      setSelectedIds(new Set(allIds));
    }
  };

  // Computed values
  const items = cart?.items ?? [];
  const allSelected = items.length > 0 && items.every(item => selectedIds.has(item.id));
  const someSelected = items.some(item => selectedIds.has(item.id));

  const selectedTotal = items
    .filter(item => selectedIds.has(item.id))
    .reduce((sum, item) => sum + Number(item.variant?.price) * item.quantity, 0);

  const selectedCount = items.filter(item => selectedIds.has(item.id)).length;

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

  // Checkbox component
  const Checkbox = ({ checked, indeterminate = false, onChange, label }) => (
    <label style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      cursor: 'pointer', userSelect: 'none',
    }}>
      <div
        onClick={onChange}
        style={{
          width: '18px', height: '18px', flexShrink: 0,
          border: '1px solid',
          borderColor: checked || indeterminate ? '#323232' : '#C8C8B4',
          backgroundColor: checked ? '#323232' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all 0.15s',
          position: 'relative',
        }}
      >
        {checked && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4L3.5 6.5L9 1" stroke="#DDDDCC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {!checked && indeterminate && (
          <div style={{ width: '8px', height: '1.5px', backgroundColor: '#323232' }} />
        )}
      </div>
      {label && (
        <span style={{ fontSize: '13px', color: '#6B6B5A' }}>{label}</span>
      )}
    </label>
  );

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading cart...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container-sm" style={{ maxWidth: '900px' }}>
        <h1 style={{
          fontSize: '28px', fontWeight: '700', color: '#323232',
          marginBottom: '32px', letterSpacing: '-0.02em',
        }}>
          Your Cart
        </h1>

        {!cart || items.length === 0 ? (
          <div style={{
            backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
            padding: '60px', textAlign: 'center',
          }}>
            <p style={{ color: '#6B6B5A', marginBottom: '20px' }}>Your cart is empty.</p>
            <button
              onClick={() => navigate('/store')}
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

            {/* Select All bar */}
            <div style={{
              backgroundColor: '#E8E8D8',
              border: '1px solid #C8C8B4',
              padding: '14px 20px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <Checkbox
                checked={allSelected}
                indeterminate={!allSelected && someSelected}
                onChange={handleSelectAll}
                label={allSelected ? 'Deselect All' : 'Select All'}
              />
              {someSelected && (
                <span style={{ fontSize: '12px', color: '#6B6B5A', letterSpacing: '0.04em' }}>
                  {selectedCount} of {items.length} {items.length === 1 ? 'item' : 'items'} selected
                </span>
              )}
            </div>

            {/* Cart Items */}
            {items.map((item) => {
              const stock = item.variant?.inventory?.quantity ?? 0;
              const isSelected = selectedIds.has(item.id);

              return (
                <div key={item.id} style={{
                  backgroundColor: '#E8E8D8',
                  border: '1px solid',
                  borderColor: isSelected ? '#323232' : '#C8C8B4',
                  padding: '20px',
                  display: 'flex', gap: '16px', alignItems: 'center',
                  transition: 'border-color 0.2s, opacity 0.2s',
                  opacity: isSelected ? 1 : 0.5,
                }}>
                  {/* Checkbox */}
                  <Checkbox
                    checked={isSelected}
                    onChange={() => handleToggleItem(item.id)}
                  />

                  {/* Image */}
                  <div style={{
                    width: '72px', height: '72px',
                    backgroundColor: '#D4D4C4', flexShrink: 0,
                    overflow: 'hidden',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {item.variant?.product?.images?.[0] ? (
                      <img src={item.variant.product.images[0].url}
                        alt={item.variant.product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '11px', color: '#9B9B8A' }}>No img</span>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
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
                  <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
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
                      borderLeft: 'none', borderRight: 'none', color: '#323232',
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
                  <p style={{
                    fontSize: '14px', fontWeight: '700', color: '#323232',
                    minWidth: '80px', textAlign: 'right', flexShrink: 0,
                  }}>
                    ₱{(Number(item.variant?.price) * item.quantity).toFixed(2)}
                  </p>

                  {/* Remove */}
                  <button
                    onClick={() => setRemoveModal({ open: true, itemId: item.id })}
                    style={{
                      background: 'none', border: 'none', color: '#9B9B8A',
                      cursor: 'pointer', fontSize: '16px', marginLeft: '4px', flexShrink: 0,
                    }}
                    onMouseEnter={e => e.target.style.color = '#8B2020'}
                    onMouseLeave={e => e.target.style.color = '#9B9B8A'}
                  >✕</button>
                </div>
              );
            })}

            {/* Order Summary */}
            <div style={{
              backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
              padding: '24px', marginTop: '8px',
            }}>
              {/* Selected breakdown */}
              <div style={{
                display: 'flex', flexDirection: 'column', gap: '10px',
                paddingBottom: '16px', marginBottom: '16px',
                borderBottom: '1px solid #C8C8B4',
              }}>
                {items.filter(item => selectedIds.has(item.id)).map(item => (
                  <div key={item.id} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <span style={{ fontSize: '13px', color: '#6B6B5A' }}>
                      {item.variant?.product?.name}
                      <span style={{ color: '#9B9B8A' }}> × {item.quantity}</span>
                    </span>
                    <span style={{ fontSize: '13px', color: '#323232', fontWeight: '500' }}>
                      ₱{(Number(item.variant?.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}

                {selectedCount === 0 && (
                  <p style={{ fontSize: '13px', color: '#9B9B8A', textAlign: 'center', padding: '8px 0' }}>
                    No items selected.
                  </p>
                )}
              </div>

              {/* Total row */}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: '20px',
              }}>
                <div>
                  <span style={{
                    fontSize: '13px', color: '#6B6B5A',
                    letterSpacing: '0.04em', textTransform: 'uppercase',
                  }}>
                    Selected Total
                  </span>
                  {selectedCount > 0 && (
                    <p style={{ fontSize: '11px', color: '#9B9B8A', marginTop: '2px' }}>
                      {selectedCount} {selectedCount === 1 ? 'item' : 'items'}
                    </p>
                  )}
                </div>
                <span style={{ fontSize: '24px', fontWeight: '700', color: '#323232' }}>
                  ₱{selectedTotal.toFixed(2)}
                </span>
              </div>

              <button
                disabled={selectedCount === 0}
                onClick={() => {
                  if (selectedCount === 0) return;
                  navigate('/checkout', {
                    state: { selectedIds: Array.from(selectedIds) },
                  });
                }}
                style={{
                  width: '100%',
                  backgroundColor: selectedCount > 0 ? '#323232' : '#E0E0D4',
                  color: selectedCount > 0 ? '#DDDDCC' : '#9B9B8A',
                  border: 'none', padding: '14px',
                  fontSize: '13px', fontWeight: '600',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  cursor: selectedCount > 0 ? 'pointer' : 'not-allowed',
                  fontFamily: 'inherit',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={e => { if (selectedCount > 0) e.target.style.backgroundColor = '#1a1a1a'; }}
                onMouseLeave={e => { if (selectedCount > 0) e.target.style.backgroundColor = '#323232'; }}
              >
                {selectedCount === 0
                  ? 'Select items to checkout'
                  : `Checkout ${selectedCount} ${selectedCount === 1 ? 'item' : 'items'}`}
              </button>
            </div>
          </div>
        )}
      </div>
      <ConfirmModal
        isOpen={removeModal.open}
        title="Remove Item"
        message="Are you sure you want to remove this item from your cart?"
        confirmLabel="Remove"
        cancelLabel="Keep"
        danger={true}
        onConfirm={handleRemove}
        onCancel={() => setRemoveModal({ open: false, itemId: null })}
      />
    </div>
  );
}