import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../api/axios';
import { uploadImage } from '../../api/cloudinary';
import ConfirmModal from '../../components/ConfirmModal';

const emptyVariant = { sku: '', name: '', price: '', stock: '' };
const emptyForm = {
  name: '', description: '', categoryId: '', isActive: true,
  images: [], variants: [{ ...emptyVariant }],
};

const inputStyle = {
  width: '100%',
  backgroundColor: '#E8E8D8',
  border: '1px solid #C8C8B4',
  color: '#323232',
  padding: '10px 14px',
  fontSize: '13px',
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 0.2s',
};

const labelStyle = {
  display: 'block',
  fontSize: '11px',
  fontWeight: '600',
  color: '#6B6B5A',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  marginBottom: '6px',
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [editImageFiles, setEditImageFiles] = useState([]);
  const [editImagePreviews, setEditImagePreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', categoryId: '', isActive: true });
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');
  const [editVariants, setEditVariants] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ open: false, productId: null, productName: '' });

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        api.get('/products/admin/all'),
        api.get('/categories'),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleVariantChange = (index, e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = [...prev.variants];
      updated[index] = { ...updated[index], [name]: value };
      return { ...prev, variants: updated };
    });
  };

  const addVariant = () => setForm(prev => ({ ...prev, variants: [...prev.variants, { ...emptyVariant }] }));
  const removeVariant = (index) => setForm(prev => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }));

  const handleImageFiles = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(files);
    setImagePreviews(files.map(f => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let uploadedImages = [];
      if (imageFiles.length > 0) {
        setUploadingImages(true);
        const urls = await Promise.all(imageFiles.map(f => uploadImage(f)));
        uploadedImages = urls.map(url => ({ url }));
        setUploadingImages(false);
      }
      await api.post('/products', {
        ...form,
        images: uploadedImages,
        variants: form.variants.map(v => ({ ...v, price: parseFloat(v.price), stock: parseInt(v.stock) })),
      });
      setForm(emptyForm);
      setImageFiles([]);
      setImagePreviews([]);
      setShowForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create product.');
    } finally {
      setSubmitting(false);
      setUploadingImages(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${deleteModal.productId}`);
      setDeleteModal({ open: false, productId: null, productName: '' });
      fetchProducts();
    } catch (err) {
      alert('Failed to delete product.');
    }
  };

  const handleToggleActive = async (product) => {
    try {
      await api.patch(`/products/${product.id}`, { isActive: !product.isActive });
      fetchData();
    } catch (err) { alert('Failed to update product.'); }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setEditForm({ name: product.name, description: product.description ?? '', categoryId: product.category?.id ?? '', isActive: product.isActive });
    setExistingImages(product.images ?? []);
    setEditImageFiles([]);
    setEditImagePreviews([]);
    setEditVariants(product.variants.map(v => ({
      id: v.id, sku: v.sku, name: v.name,
      price: String(v.price), stock: String(v.inventory?.quantity ?? 0), isActive: v.isActive,
    })));
    setEditError('');
  };

  const handleEditFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleEditImageFiles = (e) => {
    const files = Array.from(e.target.files);
    setEditImageFiles(files);
    setEditImagePreviews(files.map(f => URL.createObjectURL(f)));
  };

  const removeExistingImage = (index) => setExistingImages(prev => prev.filter((_, i) => i !== index));

  const handleEditVariantChange = (index, e) => {
    const { name, value, type, checked } = e.target;
    setEditVariants(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [name]: type === 'checkbox' ? checked : value };
      return updated;
    });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditError('');
    setEditSubmitting(true);
    try {
      let newImageUrls = [];
      if (editImageFiles.length > 0) {
        const urls = await Promise.all(editImageFiles.map(f => uploadImage(f)));
        newImageUrls = urls.map(url => ({ url }));
      }
      await api.patch(`/products/${editingProduct.id}`, {
        ...editForm,
        images: [...existingImages, ...newImageUrls],
        variants: editVariants.map(v => ({
          id: v.id, sku: v.sku, name: v.name,
          price: parseFloat(v.price), stock: parseInt(v.stock), isActive: v.isActive,
        })),
      });
      setEditingProduct(null);
      fetchData();
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update product.');
    } finally {
      setEditSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <div className="page-container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#323232', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Products
            </h1>
            <p style={{ fontSize: '13px', color: '#6B6B5A' }}>
              {products.length} {products.length === 1 ? 'product' : 'products'} total
            </p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            style={{
              backgroundColor: showForm ? 'transparent' : '#323232',
              color: showForm ? '#323232' : '#DDDDCC',
              border: showForm ? '1px solid #C8C8B4' : 'none',
              padding: '10px 20px', fontSize: '12px', fontWeight: '600',
              letterSpacing: '0.06em', textTransform: 'uppercase',
              cursor: 'pointer', fontFamily: 'inherit',
            }}
            onMouseEnter={e => { if (!showForm) e.target.style.backgroundColor = '#1a1a1a'; }}
            onMouseLeave={e => { if (!showForm) e.target.style.backgroundColor = '#323232'; }}
          >
            {showForm ? 'Cancel' : '+ Add Product'}
          </button>
        </div>

        {/* Add Product Form */}
        {showForm && (
          <div style={{ backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4', padding: '28px', marginBottom: '24px' }}>
            <p style={{ ...labelStyle, marginBottom: '20px', fontSize: '12px' }}>New Product</p>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={labelStyle}>Product Name</label>
                  <input style={inputStyle} type="text" name="name" value={form.name} onChange={handleFormChange} required
                    onFocus={e => e.target.style.borderColor = '#323232'}
                    onBlur={e => e.target.style.borderColor = '#C8C8B4'} />
                </div>
                <div>
                  <label style={labelStyle}>Category</label>
                  <select name="categoryId" value={form.categoryId} onChange={handleFormChange} required
                    style={{ ...inputStyle, cursor: 'pointer' }}
                    onFocus={e => e.target.style.borderColor = '#323232'}
                    onBlur={e => e.target.style.borderColor = '#C8C8B4'}>
                    <option value="">Select a category</option>
                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Description</label>
                <textarea name="description" value={form.description} onChange={handleFormChange} rows={3}
                  style={{ ...inputStyle, resize: 'vertical' }}
                  onFocus={e => e.target.style.borderColor = '#323232'}
                  onBlur={e => e.target.style.borderColor = '#C8C8B4'} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" name="isActive" id="isActive" checked={form.isActive} onChange={handleFormChange}
                  style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#323232' }} />
                <label htmlFor="isActive" style={{ fontSize: '13px', color: '#323232', cursor: 'pointer' }}>
                  Active (visible to customers)
                </label>
              </div>

              <div>
                <label style={labelStyle}>Product Images</label>
                <input type="file" accept="image/*" multiple onChange={handleImageFiles}
                  style={{ fontSize: '13px', color: '#6B6B5A', fontFamily: 'inherit' }} />
                {imagePreviews.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                    {imagePreviews.map((src, i) => (
                      <img key={i} src={src} alt="" style={{ width: '64px', height: '64px', objectFit: 'cover', border: '1px solid #C8C8B4' }} />
                    ))}
                  </div>
                )}
              </div>

              {/* Variants */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <label style={labelStyle}>Variants</label>
                  <button type="button" onClick={addVariant}
                    style={{
                      backgroundColor: 'transparent', border: '1px solid #C8C8B4',
                      color: '#323232', padding: '5px 12px', fontSize: '11px',
                      fontWeight: '600', letterSpacing: '0.06em', textTransform: 'uppercase',
                      cursor: 'pointer', fontFamily: 'inherit',
                    }}
                    onMouseEnter={e => e.target.style.borderColor = '#323232'}
                    onMouseLeave={e => e.target.style.borderColor = '#C8C8B4'}
                  >+ Add Variant</button>
                </div>

                {form.variants.map((variant, index) => (
                  <div key={index} style={{ backgroundColor: '#D8D8C8', border: '1px solid #C8C8B4', padding: '16px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span style={{ fontSize: '11px', color: '#6B6B5A', fontWeight: '600', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                        Variant {index + 1}
                      </span>
                      {form.variants.length > 1 && (
                        <button type="button" onClick={() => removeVariant(index)}
                          style={{ background: 'none', border: 'none', color: '#9B9B8A', cursor: 'pointer', fontSize: '12px', fontFamily: 'inherit' }}
                          onMouseEnter={e => e.target.style.color = '#8B2020'}
                          onMouseLeave={e => e.target.style.color = '#9B9B8A'}>
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="variant-grid">
                      {[
                        { label: 'SKU', name: 'sku', placeholder: 'e.g. SHIRT-RED-M' },
                        { label: 'Name', name: 'name', placeholder: 'e.g. Red / M' },
                        { label: 'Price (₱)', name: 'price', placeholder: '0.00', type: 'number' },
                        { label: 'Stock', name: 'stock', placeholder: '0', type: 'number' },
                      ].map(field => (
                        <div key={field.name}>
                          <label style={labelStyle}>{field.label}</label>
                          <input
                            type={field.type || 'text'} name={field.name}
                            value={variant[field.name]}
                            onChange={e => handleVariantChange(index, e)}
                            placeholder={field.placeholder} required
                            min={field.type === 'number' ? '0' : undefined}
                            step={field.name === 'price' ? '0.01' : undefined}
                            style={inputStyle}
                            onFocus={e => e.target.style.borderColor = '#323232'}
                            onBlur={e => e.target.style.borderColor = '#C8C8B4'} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {error && <p style={{ fontSize: '13px', color: '#8B2020' }}>{error}</p>}

              <button type="submit" disabled={submitting}
                style={{
                  backgroundColor: submitting ? '#C8C8B4' : '#323232',
                  color: submitting ? '#9B9B8A' : '#DDDDCC',
                  border: 'none', padding: '12px', fontSize: '12px', fontWeight: '600',
                  letterSpacing: '0.06em', textTransform: 'uppercase',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={e => { if (!submitting) e.target.style.backgroundColor = '#1a1a1a'; }}
                onMouseLeave={e => { if (!submitting) e.target.style.backgroundColor = '#323232'; }}>
                {uploadingImages ? 'Uploading images...' : submitting ? 'Creating...' : 'Create Product'}
              </button>
            </form>
          </div>
        )}

        {/* Products Table */}
        <div style={{ backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4', overflow: 'hidden' }}>
          <div className="table-scroll">
            {loading ? (
              <p style={{ padding: '24px', color: '#6B6B5A', fontSize: '14px' }}>Loading...</p>
            ) : products.length === 0 ? (
              <p style={{ padding: '24px', color: '#6B6B5A', fontSize: '14px' }}>No products yet. Add one above.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', minWidth: '560px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#D8D8C8', borderBottom: '1px solid #C8C8B4' }}>
                    {['Product', 'Category', 'Variants', 'Status', ''].map((h, i) => (
                      <th key={i} style={{
                        textAlign: i === 4 ? 'right' : 'left',
                        padding: '12px 20px', fontSize: '11px', fontWeight: '600',
                        color: '#6B6B5A', letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((product, idx) => (
                    <tr key={product.id}
                      style={{ borderBottom: idx < products.length - 1 ? '1px solid #C8C8B4' : 'none' }}>
                      <td style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            width: '36px', height: '36px', flexShrink: 0,
                            backgroundColor: '#D4D4C4',
                            overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {product.images?.[0] ? (
                              <img src={product.images[0].url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <span style={{ fontSize: '10px', color: '#9B9B8A' }}>—</span>
                            )}
                          </div>
                          <span style={{ fontWeight: '500', color: '#323232' }}>{product.name}</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 20px', color: '#6B6B5A', whiteSpace: 'nowrap' }}>{product.category?.name ?? '—'}</td>
                      <td style={{ padding: '14px 20px', color: '#6B6B5A' }}>{product.variants?.length ?? 0}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <button onClick={() => handleToggleActive(product)}
                          style={{
                            padding: '4px 10px', fontSize: '11px', fontWeight: '600',
                            letterSpacing: '0.04em', textTransform: 'uppercase',
                            border: '1px solid', cursor: 'pointer', fontFamily: 'inherit',
                            backgroundColor: product.isActive ? '#D4EAD8' : '#E8E8D8',
                            color: product.isActive ? '#2A6B3C' : '#9B9B8A',
                            borderColor: product.isActive ? '#B0D4BC' : '#C8C8B4',
                            whiteSpace: 'nowrap',
                          }}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </button>
                      </td>
                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
                          <button onClick={() => handleEditClick(product)}
                            style={{ background: 'none', border: 'none', color: '#6B6B5A', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}
                            onMouseEnter={e => e.target.style.color = '#323232'}
                            onMouseLeave={e => e.target.style.color = '#6B6B5A'}>Edit</button>
                          <button onClick={() => setDeleteModal({ open: true, productId: product.id, productName: product.name })}
                            style={{ background: 'none', border: 'none', color: '#9B9B8A', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}
                            onMouseEnter={e => e.target.style.color = '#8B2020'}
                            onMouseLeave={e => e.target.style.color = '#9B9B8A'}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editingProduct && (
        <div style={{
          position: 'fixed', inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200, padding: '24px',
        }}>
          <div style={{
            backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
            width: '100%', maxWidth: '560px', padding: '32px',
            maxHeight: '90vh', overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#323232' }}>Edit Product</h2>
              <button onClick={() => setEditingProduct(null)}
                style={{ background: 'none', border: 'none', color: '#9B9B8A', cursor: 'pointer', fontSize: '18px' }}
                onMouseEnter={e => e.target.style.color = '#323232'}
                onMouseLeave={e => e.target.style.color = '#9B9B8A'}>✕</button>
            </div>

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={labelStyle}>Product Name</label>
                <input style={inputStyle} type="text" name="name" value={editForm.name} onChange={handleEditFormChange} required
                  onFocus={e => e.target.style.borderColor = '#323232'}
                  onBlur={e => e.target.style.borderColor = '#C8C8B4'} />
              </div>
              <div>
                <label style={labelStyle}>Description</label>
                <textarea name="description" value={editForm.description} onChange={handleEditFormChange} rows={3}
                  style={{ ...inputStyle, resize: 'vertical' }}
                  onFocus={e => e.target.style.borderColor = '#323232'}
                  onBlur={e => e.target.style.borderColor = '#C8C8B4'} />
              </div>
              <div>
                <label style={labelStyle}>Category</label>
                <select name="categoryId" value={editForm.categoryId} onChange={handleEditFormChange} required
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  onFocus={e => e.target.style.borderColor = '#323232'}
                  onBlur={e => e.target.style.borderColor = '#C8C8B4'}>
                  <option value="">Select a category</option>
                  {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" name="isActive" id="editIsActive" checked={editForm.isActive} onChange={handleEditFormChange}
                  style={{ width: '15px', height: '15px', cursor: 'pointer', accentColor: '#323232' }} />
                <label htmlFor="editIsActive" style={{ fontSize: '13px', color: '#323232', cursor: 'pointer' }}>
                  Active (visible to customers)
                </label>
              </div>

              {existingImages.length > 0 && (
                <div>
                  <label style={labelStyle}>Current Images</label>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {existingImages.map((img, i) => (
                      <div key={i} style={{ position: 'relative' }}>
                        <img src={img.url} alt="" style={{ width: '60px', height: '60px', objectFit: 'cover', border: '1px solid #C8C8B4' }} />
                        <button type="button" onClick={() => removeExistingImage(i)}
                          style={{
                            position: 'absolute', top: '-6px', right: '-6px',
                            background: '#323232', border: 'none', color: '#DDDDCC',
                            width: '16px', height: '16px', borderRadius: '50%',
                            fontSize: '9px', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label style={labelStyle}>Add New Images</label>
                <input type="file" accept="image/*" multiple onChange={handleEditImageFiles}
                  style={{ fontSize: '13px', color: '#6B6B5A', fontFamily: 'inherit' }} />
                {editImagePreviews.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                    {editImagePreviews.map((src, i) => (
                      <img key={i} src={src} alt="" style={{ width: '60px', height: '60px', objectFit: 'cover', border: '1px solid #C8C8B4' }} />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label style={{ ...labelStyle, marginBottom: '12px' }}>Variants</label>
                {editVariants.map((v, index) => (
                  <div key={index} style={{ backgroundColor: '#D8D8C8', border: '1px solid #C8C8B4', padding: '14px', marginBottom: '10px' }}>
                    <p style={{ fontSize: '11px', color: '#6B6B5A', fontWeight: '600', letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '10px' }}>
                      Variant {index + 1}
                    </p>
                    <div className="edit-variant-grid">
                      {[
                        { label: 'SKU', name: 'sku' },
                        { label: 'Name', name: 'name' },
                        { label: 'Price (₱)', name: 'price', type: 'number' },
                        { label: 'Stock', name: 'stock', type: 'number' },
                      ].map(field => (
                        <div key={field.name}>
                          <label style={labelStyle}>{field.label}</label>
                          <input
                            type={field.type || 'text'} name={field.name}
                            value={v[field.name]}
                            onChange={e => handleEditVariantChange(index, e)}
                            min={field.type === 'number' ? '0' : undefined}
                            step={field.name === 'price' ? '0.01' : undefined}
                            style={inputStyle}
                            onFocus={e => e.target.style.borderColor = '#323232'}
                            onBlur={e => e.target.style.borderColor = '#C8C8B4'} />
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input type="checkbox" name="isActive" checked={v.isActive} onChange={e => handleEditVariantChange(index, e)}
                        style={{ width: '14px', height: '14px', cursor: 'pointer', accentColor: '#323232' }} />
                      <span style={{ fontSize: '12px', color: '#6B6B5A' }}>Active</span>
                    </div>
                  </div>
                ))}
              </div>

              {editError && <p style={{ fontSize: '13px', color: '#8B2020' }}>{editError}</p>}

              <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
                <button type="button" onClick={() => setEditingProduct(null)}
                  style={{
                    backgroundColor: 'transparent', border: '1px solid #C8C8B4',
                    color: '#323232', padding: '10px 20px', fontSize: '12px',
                    fontWeight: '600', letterSpacing: '0.06em', textTransform: 'uppercase',
                    cursor: 'pointer', fontFamily: 'inherit',
                  }}
                  onMouseEnter={e => e.target.style.borderColor = '#323232'}
                  onMouseLeave={e => e.target.style.borderColor = '#C8C8B4'}>Cancel</button>
                <button type="submit" disabled={editSubmitting}
                  style={{
                    flex: 1,
                    backgroundColor: editSubmitting ? '#C8C8B4' : '#323232',
                    color: editSubmitting ? '#9B9B8A' : '#DDDDCC',
                    border: 'none', padding: '10px', fontSize: '12px', fontWeight: '600',
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                    cursor: editSubmitting ? 'not-allowed' : 'pointer',
                    fontFamily: 'inherit',
                  }}
                  onMouseEnter={e => { if (!editSubmitting) e.target.style.backgroundColor = '#1a1a1a'; }}
                  onMouseLeave={e => { if (!editSubmitting) e.target.style.backgroundColor = '#323232'; }}>
                  {editSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        isOpen={deleteModal.open}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteModal.productName}"? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger={true}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, productId: null, productName: '' })}
      />
    </AdminLayout>
  );
}