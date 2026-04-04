import { useState } from 'react';
import macbidLogo from '../../images/macbid-logo.png';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const inputStyle = {
  width: '100%',
  backgroundColor: '#F0F0E4',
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
  fontSize: '12px',
  fontWeight: '500',
  color: '#6B6B5A',
  marginBottom: '6px',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
};

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    if (isLogin) {
      const res = await api.post('/auth/login', {
        identifier: formData.email,
        password: formData.password,
      });
      const token = res.data.access_token;
      const userData = res.data.user;
      login(token, userData);
      navigate(userData.role === 'ADMIN' ? '/admin' : '/store');
    } else {
      const res = await api.post('/auth/register', formData);
      if (res.data.requiresVerification) {
        navigate('/verify-otp', { state: { email: formData.email } });
      }
    }
  } catch (err) {
    // Check if the error is because the account is unverified
    try {
      const parsed = JSON.parse(err.response?.data?.message);
      if (parsed.requiresVerification) {
        navigate('/verify-otp', { state: { email: parsed.email } });
        return;
      }
    } catch (_) {}
    setError(err.response?.data?.message || 'Something went wrong.');
  } finally {
    setLoading(false);
  }
};

const validatePassword = (password) => {
  const rules = [
    { test: password.length >= 8, text: 'At least 8 characters' },
    { test: /[A-Z]/.test(password), text: 'At least 1 uppercase letter' },
    { test: /[0-9]/.test(password), text: 'At least 1 number' },
    { test: /[^A-Za-z0-9]/.test(password), text: 'At least 1 special character' },
  ];
  return rules;
};

  return (
    <div style={{
      minHeight: '100svh',
      backgroundColor: '#DDDDCC',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div style={{ width: '100%', maxWidth: '400px' }}>
        {/* Store name */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <img src={macbidLogo} alt="macbid logo" style={{ height: '48px', width: 'auto' }} />
            <p style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#323232', margin: 0 }}>
              macbid
            </p>
          </div>
        </div>

        {/* Card */}
        <div style={{
          backgroundColor: '#E8E8D8',
          border: '1px solid #C8C8B4',
          padding: '40px',
        }}>
          <h1 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '4px', color: '#323232' }}>
            {isLogin ? 'Sign in' : 'Create account'}
          </h1>
          <p style={{ fontSize: '13px', color: '#6B6B5A', marginBottom: '28px' }}>
            {isLogin ? 'Welcome back.' : 'Join macbid today.'}
          </p>

          {error && (
            <div style={{
              backgroundColor: '#F5E0E0',
              border: '1px solid #DDB0B0',
              color: '#8B2020',
              fontSize: '13px',
              padding: '10px 14px',
              marginBottom: '20px',
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {!isLogin && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input style={inputStyle} type="text" name="firstName" value={formData.firstName} onChange={handleChange} required
                    onFocus={e => e.target.style.borderColor = '#323232'}
                    onBlur={e => e.target.style.borderColor = '#C8C8B4'}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input style={inputStyle} type="text" name="lastName" value={formData.lastName} onChange={handleChange} required
                    onFocus={e => e.target.style.borderColor = '#323232'}
                    onBlur={e => e.target.style.borderColor = '#C8C8B4'}
                  />
                </div>
              </div>
            )}

            <div>
              <label style={labelStyle}>
                {isLogin ? 'Email or Username' : 'Email'}
              </label>
              <input
                style={inputStyle}
                type={isLogin ? 'text' : 'email'}
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder={isLogin ? 'Enter email or username' : ''}
                onFocus={e => e.target.style.borderColor = '#323232'}
                onBlur={e => e.target.style.borderColor = '#C8C8B4'}
              />
            </div>

            <div>
              <label style={labelStyle}>Password</label>
              <input style={inputStyle} type="password" name="password" value={formData.password} onChange={handleChange} required
                onFocus={e => e.target.style.borderColor = '#323232'}
                onBlur={e => e.target.style.borderColor = '#C8C8B4'}
              />
              {/* Password rules — only show on register */}
              {!isLogin && formData.password && (
                <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {validatePassword(formData.password).map((rule, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{
                        fontSize: '11px',
                        color: rule.test ? '#2A6B3C' : '#8B2020',
                      }}>
                        {rule.test ? '✓' : '✕'}
                      </span>
                      <span style={{
                        fontSize: '11px',
                        color: rule.test ? '#2A6B3C' : '#8B2020',
                      }}>
                        {rule.text}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || (!isLogin && validatePassword(formData.password).some(r => !r.test))}
              style={{
                backgroundColor: '#323232',
                color: '#DDDDCC',
                border: 'none',
                padding: '12px',
                fontSize: '13px',
                fontWeight: '600',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: (loading || (!isLogin && validatePassword(formData.password).some(r => !r.test))) ? 'not-allowed' : 'pointer',
                opacity: (loading || (!isLogin && validatePassword(formData.password).some(r => !r.test))) ? 0.6 : 1,
                transition: 'background-color 0.2s',
                fontFamily: 'inherit',
                marginTop: '4px',
              }}
              onMouseEnter={e => { if (!loading) e.target.style.backgroundColor = '#1a1a1a'; }}
              onMouseLeave={e => { if (!loading) e.target.style.backgroundColor = '#323232'; }}
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '13px', color: '#6B6B5A', marginTop: '24px' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              style={{
                background: 'none', border: 'none', color: '#323232',
                fontWeight: '600', cursor: 'pointer', fontSize: '13px',
                textDecoration: 'underline', fontFamily: 'inherit',
              }}
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}