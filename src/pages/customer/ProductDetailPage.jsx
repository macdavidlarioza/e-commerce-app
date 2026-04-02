import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';
import { useCart } from '../../context/CartContext';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [message, setMessage] = useState('');
  const { fetchCartCount } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${slug}`);
        setProduct(res.data);
        setSelectedVariant(res.data.variants?.[0] ?? null);
      } catch (err) {
        console.error('Failed to load product', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const stock = selectedVariant?.inventory?.quantity ?? 0;

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    setAddingToCart(true);
    setMessage('');
    try {
      await api.post('/cart', { variantId: selectedVariant.id, quantity });
      await fetchCartCount();
      setMessage('Added to cart.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to add to cart.');
    } finally {
      setAddingToCart(false);
    }
  };

  const ctrlBtn = {
    backgroundColor: '#E8E8D8',
    border: '1px solid #C8C8B4',
    color: '#323232',
    padding: '8px 14px',
    fontSize: '14px',
    fontFamily: 'inherit',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  };

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar /><p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading...</p>
    </div>
  );

  if (!product) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar /><p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Product not found.</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container">
        <button onClick={() => navigate(-1)}
          style={{
            background: 'none', border: 'none', color: '#6B6B5A',
            fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit',
            marginBottom: '32px', padding: 0, letterSpacing: '0.04em',
          }}
          onMouseEnter={e => e.target.style.color = '#323232'}
          onMouseLeave={e => e.target.style.color = '#6B6B5A'}>
          ← Back
        </button>

        <div className="two-col" style={{
          backgroundColor: '#E8E8D8',
          border: '1px solid #C8C8B4',
          padding: '40px',
        }}>
          {/* Image */}
          <div style={{
            backgroundColor: '#D4D4C4', minHeight: '320px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
          }}>
            {product.images?.[0] ? (
              <img src={product.images[0].url} alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span style={{ color: '#9B9B8A', fontSize: '13px' }}>No image available</span>
            )}
          </div>

          {/* Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <p style={{ fontSize: '11px', color: '#9B9B8A', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '8px' }}>
                {product.category?.name}
              </p>
              <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#323232', lineHeight: '1.3' }}>
                {product.name}
              </h1>
            </div>

            {product.description && (
              <p style={{ fontSize: '14px', color: '#6B6B5A', lineHeight: '1.7' }}>{product.description}</p>
            )}

            {product.variants?.length > 0 && (
              <div>
                <p style={{ fontSize: '11px', fontWeight: '600', color: '#6B6B5A', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Variant
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {product.variants.map(v => (
                    <button key={v.id} onClick={() => { setSelectedVariant(v); setQuantity(1); }}
                      style={{
                        padding: '8px 16px', fontSize: '13px', border: '1px solid',
                        cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
                        backgroundColor: selectedVariant?.id === v.id ? '#323232' : 'transparent',
                        color: selectedVariant?.id === v.id ? '#DDDDCC' : '#323232',
                        borderColor: selectedVariant?.id === v.id ? '#323232' : '#C8C8B4',
                      }}>{v.name}</button>
                  ))}
                </div>
              </div>
            )}

            {selectedVariant && (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px' }}>
                <p style={{ fontSize: '26px', fontWeight: '700', color: '#323232' }}>
                  ₱{Number(selectedVariant.price).toFixed(2)}
                </p>
                <p style={{ fontSize: '13px', color: stock > 0 ? '#2A6B3C' : '#8B2020' }}>
                  {stock > 0 ? `${stock} in stock` : 'Out of stock'}
                </p>
              </div>
            )}

            {stock > 0 && (
              <div>
                <p style={{ fontSize: '11px', fontWeight: '600', color: '#6B6B5A', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '10px' }}>
                  Quantity
                </p>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    style={{ ...ctrlBtn, borderRight: 'none' }}
                    onMouseEnter={e => e.target.style.backgroundColor = '#D4D4C4'}
                    onMouseLeave={e => e.target.style.backgroundColor = '#E8E8D8'}>−</button>
                  <span style={{
                    padding: '8px 20px', fontSize: '14px',
                    border: '1px solid #C8C8B4', borderLeft: 'none', borderRight: 'none',
                    color: '#323232', minWidth: '50px', textAlign: 'center',
                  }}>{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(stock, q + 1))}
                    style={{ ...ctrlBtn, borderLeft: 'none' }}
                    onMouseEnter={e => e.target.style.backgroundColor = '#D4D4C4'}
                    onMouseLeave={e => e.target.style.backgroundColor = '#E8E8D8'}>+</button>
                </div>
              </div>
            )}

            <button onClick={handleAddToCart} disabled={addingToCart || stock === 0}
              style={{
                backgroundColor: stock === 0 ? '#C8C8B4' : '#323232',
                color: stock === 0 ? '#9B9B8A' : '#DDDDCC',
                border: 'none', padding: '14px', fontSize: '13px', fontWeight: '600',
                letterSpacing: '0.08em', textTransform: 'uppercase',
                cursor: (addingToCart || stock === 0) ? 'not-allowed' : 'pointer',
                opacity: addingToCart ? 0.7 : 1,
                fontFamily: 'inherit', transition: 'background-color 0.2s',
              }}
              onMouseEnter={e => { if (stock > 0 && !addingToCart) e.target.style.backgroundColor = '#1a1a1a'; }}
              onMouseLeave={e => { if (stock > 0 && !addingToCart) e.target.style.backgroundColor = '#323232'; }}>
              {addingToCart ? 'Adding...' : stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>

            {message && (
              <p style={{ fontSize: '13px', color: message.includes('Added') ? '#2A6B3C' : '#8B2020' }}>
                {message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}