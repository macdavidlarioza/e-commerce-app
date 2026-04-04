import { useState } from 'react';
import macbidLogo from '../images/macbid-logo.png';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from './ConfirmModal';


const navItems = [
  { to: '/admin', label: 'Dashboard', exact: true },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
];

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  const handleLogout = () => setLogoutModal(true);
  const confirmLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (item) =>
    item.exact
      ? location.pathname === item.to
      : location.pathname.startsWith(item.to);

  const Sidebar = ({ mobile = false }) => (
    <aside style={{
      width: mobile ? '100%' : '220px',
      backgroundColor: '#323232',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      ...(mobile ? {} : { minHeight: '100vh', position: 'sticky', top: 0, height: '100vh' }),
    }}>
      {/* Logo */}
      <div style={{
        padding: '28px 24px 24px',
        borderBottom: '1px solid #444',
      }}>
        <Link to="/admin" style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          color: '#DDDDCC', fontSize: '18px', fontWeight: '700',
          letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none',
        }}>
          <img src={macbidLogo} alt="macbid logo" style={{ height: '26px', width: 'auto' }} />
          macbid
        </Link>
        <p style={{ color: '#666', fontSize: '11px', marginTop: '4px', letterSpacing: '0.04em' }}>
          Admin Panel
        </p>
      </div>

      {/* Nav */}
      <nav style={{ padding: '16px 0', flex: 1 }}>
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            style={{
              display: 'block',
              padding: '10px 24px',
              fontSize: '13px',
              letterSpacing: '0.04em',
              textDecoration: 'none',
              transition: 'all 0.15s',
              backgroundColor: isActive(item) ? '#444' : 'transparent',
              color: isActive(item) ? '#DDDDCC' : '#AAAAAA',
              borderLeft: isActive(item) ? '2px solid #DDDDCC' : '2px solid transparent',
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '20px 24px', borderTop: '1px solid #444' }}>
        <p style={{ color: '#666', fontSize: '11px', marginBottom: '2px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Signed in as
        </p>
        <p style={{ color: '#AAAAAA', fontSize: '12px', marginBottom: '14px', wordBreak: 'break-all' }}>
          {user?.email}
        </p>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            border: '1px solid #555',
            color: '#AAAAAA',
            padding: '8px',
            fontSize: '12px',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.target.style.borderColor = '#DDDDCC'; e.target.style.color = '#DDDDCC'; }}
          onMouseLeave={e => { e.target.style.borderColor = '#555'; e.target.style.color = '#AAAAAA'; }}
        >
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#DDDDCC' }}>

      {/* Desktop Sidebar */}
      <div className="hide-on-mobile">
        <Sidebar />
      </div>

      {/* Mobile Top Bar */}
      <div className="show-on-mobile" style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        backgroundColor: '#323232',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 20px', height: '52px',
      }}>
        <Link to="/admin" style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          color: '#DDDDCC', fontSize: '18px', fontWeight: '700',
          letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none',
        }}>
          <img src={macbidLogo} alt="macbid logo" style={{ height: '26px', width: 'auto' }} />
          macbid
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{ background: 'none', border: 'none', color: '#DDDDCC', fontSize: '20px', cursor: 'pointer' }}>
          {sidebarOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="show-on-mobile" style={{
          position: 'fixed', top: '52px', left: 0, right: 0, bottom: 0,
          zIndex: 99, backgroundColor: '#323232',
        }}>
          <Sidebar mobile />
        </div>
      )}

      {/* Main Content */}
      <main style={{
        flex: 1,
        overflowX: 'hidden',
      }}
        className="admin-main-content">
        {children}
      </main>
      <ConfirmModal
        isOpen={logoutModal}
        title="Sign Out"
        message="Are you sure you want to sign out of your account?"
        confirmLabel="Sign Out"
        cancelLabel="Stay"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutModal(false)}
      />
    </div>
  );
}