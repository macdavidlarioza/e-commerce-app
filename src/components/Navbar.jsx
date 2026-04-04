import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ConfirmModal from './ConfirmModal';
import macbidLogo from '../images/macbid-logo.png';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const [logoutModal, setLogoutModal] = useState(false);

  const handleLogout = () => setLogoutModal(true);
  const confirmLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinkStyle = {
    color: '#AAAAAA',
    fontSize: '13px',
    letterSpacing: '0.04em',
    textDecoration: 'none',
    transition: 'color 0.2s',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    padding: 0,
  };

  return (
    <nav style={{ backgroundColor: '#323232', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{
        /* No maxWidth — full width edge to edge */
        width: '100%',
        padding: '0 32px',
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Logo — far left */}

        <Link to="/store" style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          color: '#DDDDCC', fontSize: '18px', fontWeight: '700',
          letterSpacing: '0.08em', textTransform: 'uppercase', textDecoration: 'none',
        }}>
          <img src={macbidLogo} alt="macbid logo" style={{ height: '28px', width: 'auto' }} />
          macbid
        </Link>

        {/* Desktop Links — far right */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}
            className="hide-on-mobile">
            {user.role === 'CUSTOMER' && (
              <>
                <Link to="/store" style={navLinkStyle}
                  onMouseEnter={e => e.target.style.color = '#DDDDCC'}
                  onMouseLeave={e => e.target.style.color = '#AAAAAA'}>
                  Shop
                </Link>
                <Link to="/profile" style={navLinkStyle}
                  onMouseEnter={e => e.target.style.color = '#DDDDCC'}
                  onMouseLeave={e => e.target.style.color = '#AAAAAA'}>
                  Profile
                </Link>
                <Link to="/orders" style={navLinkStyle}
                  onMouseEnter={e => e.target.style.color = '#DDDDCC'}
                  onMouseLeave={e => e.target.style.color = '#AAAAAA'}>
                  Orders
                </Link>
                <Link to="/cart" style={{ ...navLinkStyle, position: 'relative' }}
                  onMouseEnter={e => e.target.style.color = '#DDDDCC'}
                  onMouseLeave={e => e.target.style.color = '#AAAAAA'}>
                  Cart
                  {cartCount > 0 && (
                    <span style={{
                      position: 'absolute', top: '-8px', right: '-14px',
                      backgroundColor: '#DDDDCC', color: '#323232',
                      fontSize: '10px', fontWeight: '700',
                      width: '18px', height: '18px', borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}
            {user.role === 'ADMIN' && (
              <Link to="/admin" style={navLinkStyle}
                onMouseEnter={e => e.target.style.color = '#DDDDCC'}
                onMouseLeave={e => e.target.style.color = '#AAAAAA'}>
                Dashboard
              </Link>
            )}
            <span style={{ color: '#666666', fontSize: '12px' }}>{user.email}</span>
            <button onClick={handleLogout} style={{
              ...navLinkStyle,
              border: '1px solid #555555', padding: '6px 14px',
            }}
              onMouseEnter={e => { e.target.style.borderColor = '#DDDDCC'; e.target.style.color = '#DDDDCC'; }}
              onMouseLeave={e => { e.target.style.borderColor = '#555555'; e.target.style.color = '#AAAAAA'; }}>
              Logout
            </button>
          </div>
        )}

        {/* Logged-out state — show Login link on desktop */}
        {!user && (
          <div className="hide-on-mobile">
            <Link to="/login" style={{
              ...navLinkStyle,
              border: '1px solid #555555', padding: '6px 14px',
            }}
              onMouseEnter={e => { e.target.style.borderColor = '#DDDDCC'; e.target.style.color = '#DDDDCC'; }}
              onMouseLeave={e => { e.target.style.borderColor = '#555555'; e.target.style.color = '#AAAAAA'; }}>
              Sign In
            </Link>
          </div>
        )}

        {/* Mobile Hamburger — only shown when logged in */}
        {user && (
          <button
            className="show-on-mobile"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: 'none', border: 'none', color: '#DDDDCC',
              fontSize: '20px', cursor: 'pointer', padding: '4px',
            }}>
            {menuOpen ? '✕' : '☰'}
          </button>
        )}

        {/* Mobile login button when logged out */}
        {!user && (
          <Link to="/login"
            className="show-on-mobile"
            style={{
              color: '#AAAAAA', fontSize: '13px',
              textDecoration: 'none', letterSpacing: '0.04em',
            }}>
            Sign In
          </Link>
        )}
      </div>

      {/* Mobile Dropdown — only when logged in */}
      {user && menuOpen && (
        <div className="show-on-mobile" style={{
          backgroundColor: '#2a2a2a',
          borderTop: '1px solid #444',
          padding: '16px 24px',
          display: 'flex', flexDirection: 'column', gap: '16px',
        }}>
          <span style={{ color: '#666666', fontSize: '12px' }}>{user.email}</span>
          {user.role === 'CUSTOMER' && (
            <>
              <Link to="/store" onClick={() => setMenuOpen(false)}
                style={{ color: '#AAAAAA', fontSize: '14px', textDecoration: 'none' }}>
                Shop
              </Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)}
                style={{ color: '#AAAAAA', fontSize: '14px', textDecoration: 'none' }}>
                Profile
              </Link>
              <Link to="/orders" onClick={() => setMenuOpen(false)}
                style={{ color: '#AAAAAA', fontSize: '14px', textDecoration: 'none' }}>
                Orders
              </Link>
              <Link to="/cart" onClick={() => setMenuOpen(false)}
                style={{ color: '#AAAAAA', fontSize: '14px', textDecoration: 'none' }}>
                Cart {cartCount > 0 && `(${cartCount})`}
              </Link>
            </>
          )}
          {user.role === 'ADMIN' && (
            <Link to="/admin" onClick={() => setMenuOpen(false)}
              style={{ color: '#AAAAAA', fontSize: '14px', textDecoration: 'none' }}>
              Dashboard
            </Link>
          )}
          <button onClick={handleLogout} style={{
              ...navLinkStyle,
              border: '1px solid #555555', padding: '6px 14px',
            }}>
              Logout
            </button>
        </div>
      )}
      <ConfirmModal
        isOpen={logoutModal}
        title="Sign Out"
        message="Are you sure you want to sign out of your account?"
        confirmLabel="Sign Out"
        cancelLabel="Stay"
        onConfirm={confirmLogout}
        onCancel={() => setLogoutModal(false)}
      />
    </nav>
  );
}