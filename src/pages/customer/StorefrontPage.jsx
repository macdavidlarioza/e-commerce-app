import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

export default function StorefrontPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories'),
        ]);
        setProducts(productsRes.data);
        setCategories(categoriesRes.data);
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = products
    .filter(p => selectedCategory ? p.category?.id === selectedCategory : true)
    .filter(p =>
      search.trim() === '' ? true :
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase())
    );

  const getLowestPrice = (variants) => {
    if (!variants || variants.length === 0) return null;
    return Math.min(...variants.map(v => Number(v.price)));
  };

  const filterBtnStyle = (active) => ({
    padding: '6px 16px',
    fontSize: '12px',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    fontWeight: '500',
    border: '1px solid',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.2s',
    backgroundColor: active ? '#323232' : 'transparent',
    color: active ? '#DDDDCC' : '#6B6B5A',
    borderColor: active ? '#323232' : '#C8C8B4',
  });

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container" style={{ maxWidth: '1200px' }}>
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#323232', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            All Products
          </h1>
          <p style={{ fontSize: '13px', color: '#6B6B5A' }}>
            {filtered.length} {filtered.length === 1 ? 'item' : 'items'} available
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <input
            type="text" value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            style={{
              width: '100%', backgroundColor: '#E8E8D8',
              border: '1px solid #C8C8B4', color: '#323232',
              padding: '10px 40px 10px 14px', fontSize: '14px',
              outline: 'none', fontFamily: 'inherit',
            }}
            onFocus={e => e.target.style.borderColor = '#323232'}
            onBlur={e => e.target.style.borderColor = '#C8C8B4'}
          />
          {search && (
            <button onClick={() => setSearch('')}
              style={{
                position: 'absolute', right: '12px', top: '50%',
                transform: 'translateY(-50%)', background: 'none',
                border: 'none', color: '#6B6B5A', cursor: 'pointer', fontSize: '14px',
              }}>✕</button>
          )}
        </div>

        {/* Category Filter */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '40px' }}>
          <button onClick={() => setSelectedCategory('')} style={filterBtnStyle(selectedCategory === '')}>All</button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} style={filterBtnStyle(selectedCategory === cat.id)}>
              {cat.name}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <p style={{ color: '#6B6B5A', fontSize: '14px' }}>Loading products...</p>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <p style={{ color: '#6B6B5A', marginBottom: '16px' }}>No products found.</p>
            {(search || selectedCategory) && (
              <button onClick={() => { setSearch(''); setSelectedCategory(''); }}
                style={{
                  background: 'none', border: '1px solid #323232',
                  color: '#323232', padding: '8px 20px', fontSize: '13px',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>Clear filters</button>
            )}
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} getLowestPrice={getLowestPrice} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ product, getLowestPrice }) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link to={`/products/${product.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'block', backgroundColor: '#E8E8D8',
        border: '1px solid', borderColor: hovered ? '#323232' : '#C8C8B4',
        textDecoration: 'none', transition: 'border-color 0.2s', overflow: 'hidden',
      }}>
      <div style={{
        backgroundColor: '#D4D4C4', height: '220px',
        overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {product.images?.[0] ? (
          <img src={product.images[0].url} alt={product.name}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              transform: hovered ? 'scale(1.04)' : 'scale(1)',
              transition: 'transform 0.4s ease',
            }} />
        ) : (
          <span style={{ color: '#9B9B8A', fontSize: '13px' }}>No image</span>
        )}
      </div>
      <div style={{ padding: '16px' }}>
        <p style={{ fontSize: '11px', color: '#9B9B8A', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '6px' }}>
          {product.category?.name}
        </p>
        <h2 style={{ fontSize: '14px', fontWeight: '600', color: '#323232', marginBottom: '8px', lineHeight: '1.4' }}>
          {product.name}
        </h2>
        <p style={{ fontSize: '14px', fontWeight: '700', color: '#323232' }}>
          {getLowestPrice(product.variants) !== null
            ? `From ₱${getLowestPrice(product.variants).toFixed(2)}`
            : 'No variants'}
        </p>
      </div>
    </Link>
  );
}