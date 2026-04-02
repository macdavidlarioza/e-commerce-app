import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/AdminLayout';

function DashCard({ to, title, description, cta }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link to={to}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', flexDirection: 'column', gap: '12px',
        backgroundColor: '#E8E8D8',
        border: '1px solid', borderColor: hovered ? '#323232' : '#C8C8B4',
        padding: '32px', textDecoration: 'none', transition: 'border-color 0.2s',
      }}>
      <h2 style={{ fontSize: '15px', fontWeight: '600', color: '#323232' }}>{title}</h2>
      <p style={{ fontSize: '13px', color: '#6B6B5A', lineHeight: '1.6' }}>{description}</p>
      <span style={{
        fontSize: '12px', fontWeight: '600', color: '#323232',
        letterSpacing: '0.06em', textTransform: 'uppercase',
        marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid #C8C8B4',
      }}>
        {cta} →
      </span>
    </Link>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <AdminLayout>
      <div className="page-container">
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#323232', letterSpacing: '-0.02em', marginBottom: '4px' }}>
            Dashboard
          </h1>
          <p style={{ fontSize: '13px', color: '#6B6B5A' }}>Welcome back, {user?.email}</p>
        </div>

        <div className="dash-grid">
          <DashCard
            to="/admin/products"
            title="Manage Products"
            description="Add, edit, or remove products, manage variants and inventory levels."
            cta="Go to Products"
          />
          <DashCard
            to="/admin/categories"
            title="Manage Categories"
            description="Create or delete product categories used to organize your catalog."
            cta="Go to Categories"
          />
        </div>
      </div>
    </AdminLayout>
  );
}