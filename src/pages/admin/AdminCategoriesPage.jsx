import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import api from '../../api/axios';
import ConfirmModal from '../../components/ConfirmModal';

const inputStyle = {
  flex: 1,
  backgroundColor: '#E8E8D8',
  border: '1px solid #C8C8B4',
  color: '#323232',
  padding: '10px 14px',
  fontSize: '14px',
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

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, categoryId: null, categoryName: '' });

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await api.post('/categories', { name: newName });
      setNewName('');
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
  try {
    await api.delete(`/categories/${deleteModal.categoryId}`);
    setDeleteModal({ open: false, categoryId: null, categoryName: '' });
    fetchCategories();
  } catch (err) {
    alert('Failed to delete category.');
  }
};

  return (
    <AdminLayout>
      <div className="page-container-sm">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#323232', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            Categories
          </h1>
          <p style={{ fontSize: '13px', color: '#6B6B5A' }}>
            Manage the categories that organize your products.
          </p>
        </div>

        {/* Add Form */}
        <div style={{ backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4', padding: '28px', marginBottom: '20px' }}>
          <p style={labelStyle}>Add New Category</p>
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <input
              type="text" value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Category name" required
              style={{ ...inputStyle, minWidth: '200px' }}
              onFocus={e => e.target.style.borderColor = '#323232'}
              onBlur={e => e.target.style.borderColor = '#C8C8B4'}
            />
            <button type="submit" disabled={creating}
              style={{
                backgroundColor: creating ? '#C8C8B4' : '#323232',
                color: creating ? '#9B9B8A' : '#DDDDCC',
                border: 'none', padding: '10px 24px',
                fontSize: '12px', fontWeight: '600',
                letterSpacing: '0.06em', textTransform: 'uppercase',
                cursor: creating ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => { if (!creating) e.target.style.backgroundColor = '#1a1a1a'; }}
              onMouseLeave={e => { if (!creating) e.target.style.backgroundColor = '#323232'; }}
            >
              {creating ? 'Adding...' : 'Add Category'}
            </button>
          </form>
          {error && <p style={{ fontSize: '13px', color: '#8B2020', marginTop: '10px' }}>{error}</p>}
        </div>

        {/* Table */}
        <div style={{ backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4', overflow: 'hidden' }}>
          <div className="table-scroll">
            {loading ? (
              <p style={{ padding: '24px', color: '#6B6B5A', fontSize: '14px' }}>Loading...</p>
            ) : categories.length === 0 ? (
              <p style={{ padding: '24px', color: '#6B6B5A', fontSize: '14px' }}>No categories yet. Add one above.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px', minWidth: '400px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#D8D8C8', borderBottom: '1px solid #C8C8B4' }}>
                    {['Name', 'Slug', 'Products', ''].map((h, i) => (
                      <th key={i} style={{
                        textAlign: i === 3 ? 'right' : 'left',
                        padding: '12px 20px', fontSize: '11px', fontWeight: '600',
                        color: '#6B6B5A', letterSpacing: '0.06em', textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat, idx) => (
                    <tr key={cat.id} style={{ borderBottom: idx < categories.length - 1 ? '1px solid #C8C8B4' : 'none' }}>
                      <td style={{ padding: '14px 20px', fontWeight: '500', color: '#323232', whiteSpace: 'nowrap' }}>{cat.name}</td>
                      <td style={{ padding: '14px 20px', color: '#6B6B5A' }}>{cat.slug}</td>
                      <td style={{ padding: '14px 20px', color: '#6B6B5A' }}>{cat._count?.products ?? 0}</td>
                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <button onClick={() => setDeleteModal({ open: true, categoryId: category.id, categoryName: category.name })}
                          style={{ background: 'none', border: 'none', color: '#9B9B8A', fontSize: '13px', cursor: 'pointer', fontFamily: 'inherit' }}
                          onMouseEnter={e => e.target.style.color = '#8B2020'}
                          onMouseLeave={e => e.target.style.color = '#9B9B8A'}
                        >Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
      <ConfirmModal
        isOpen={deleteModal.open}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteModal.categoryName}"? This cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger={true}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, categoryId: null, categoryName: '' })}
      />
    </AdminLayout>
  );
}