import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const inputStyle = {
  width: '100%',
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
  fontWeight: '500',
  color: '#9B9B8A',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  marginBottom: '6px',
};

export default function ProfilePage() {
  const { user, login } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', password: '', confirmPassword: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/auth/me');
        setProfile(res.data);
        setForm((prev) => ({ ...prev, firstName: res.data.firstName, lastName: res.data.lastName }));
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.password && form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        ...(form.password && { password: form.password }),
      };
      const res = await api.patch('/auth/me', payload);
      setProfile(res.data);
      const token = localStorage.getItem('token');
      login(token, { ...user, email: res.data.email, role: res.data.role });
      setSuccess('Profile updated.');
      setEditing(false);
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '48px 24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#323232', marginBottom: '32px', letterSpacing: '-0.02em' }}>
          My Profile
        </h1>

        <div style={{ backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4', padding: '40px' }}>
          {/* Avatar row */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '16px',
            paddingBottom: '28px', marginBottom: '28px',
            borderBottom: '1px solid #C8C8B4',
          }}>
            <div style={{
              width: '56px', height: '56px',
              backgroundColor: '#323232',
              color: '#DDDDCC',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px', fontWeight: '700', letterSpacing: '0.02em',
              flexShrink: 0,
            }}>
              {profile?.firstName?.[0]}{profile?.lastName?.[0]}
            </div>
            <div>
              <p style={{ fontWeight: '600', color: '#323232', fontSize: '16px' }}>
                {profile?.firstName} {profile?.lastName}
              </p>
              <p style={{ fontSize: '13px', color: '#6B6B5A' }}>{profile?.email}</p>
              <span style={{
                fontSize: '11px', letterSpacing: '0.06em',
                textTransform: 'uppercase', color: '#9B9B8A',
              }}>
                {profile?.role}
              </span>
            </div>
          </div>

          {success && (
            <div style={{
              backgroundColor: '#E0EDE5', border: '1px solid #B0D4BC',
              color: '#2A6B3C', fontSize: '13px', padding: '10px 14px', marginBottom: '20px',
            }}>
              {success}
            </div>
          )}

          {!editing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <p style={labelStyle}>First Name</p>
                  <p style={{ fontSize: '14px', color: '#323232', fontWeight: '500' }}>{profile?.firstName}</p>
                </div>
                <div>
                  <p style={labelStyle}>Last Name</p>
                  <p style={{ fontSize: '14px', color: '#323232', fontWeight: '500' }}>{profile?.lastName}</p>
                </div>
              </div>
              <div>
                <p style={labelStyle}>Email</p>
                <p style={{ fontSize: '14px', color: '#323232', fontWeight: '500' }}>{profile?.email}</p>
              </div>
              <div>
                <p style={labelStyle}>Member Since</p>
                <p style={{ fontSize: '14px', color: '#323232', fontWeight: '500' }}>
                  {new Date(profile?.createdAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
              <button
                onClick={() => setEditing(true)}
                style={{
                  backgroundColor: '#323232', color: '#DDDDCC',
                  border: 'none', padding: '12px',
                  fontSize: '13px', fontWeight: '600',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  cursor: 'pointer', fontFamily: 'inherit', marginTop: '8px',
                  transition: 'background-color 0.2s',
                }}
                onMouseEnter={e => e.target.style.backgroundColor = '#1a1a1a'}
                onMouseLeave={e => e.target.style.backgroundColor = '#323232'}
              >
                Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input style={inputStyle} type="text" name="firstName" value={form.firstName} onChange={handleChange} required
                    onFocus={e => e.target.style.borderColor = '#323232'}
                    onBlur={e => e.target.style.borderColor = '#C8C8B4'}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input style={inputStyle} type="text" name="lastName" value={form.lastName} onChange={handleChange} required
                    onFocus={e => e.target.style.borderColor = '#323232'}
                    onBlur={e => e.target.style.borderColor = '#C8C8B4'}
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>
                  New Password <span style={{ color: '#9B9B8A', fontWeight: '400', textTransform: 'none', letterSpacing: 0 }}>(leave blank to keep current)</span>
                </label>
                <input style={inputStyle} type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters"
                  onFocus={e => e.target.style.borderColor = '#323232'}
                  onBlur={e => e.target.style.borderColor = '#C8C8B4'}
                />
              </div>

              {form.password && (
                <div>
                  <label style={labelStyle}>Confirm New Password</label>
                  <input style={inputStyle} type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange}
                    onFocus={e => e.target.style.borderColor = '#323232'}
                    onBlur={e => e.target.style.borderColor = '#C8C8B4'}
                  />
                </div>
              )}

              {error && (
                <p style={{ fontSize: '13px', color: '#8B2020' }}>{error}</p>
              )}

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => { setEditing(false); setError(''); }}
                  style={{
                    flex: 1, backgroundColor: 'transparent',
                    border: '1px solid #C8C8B4', color: '#323232',
                    padding: '12px', fontSize: '13px', fontWeight: '600',
                    letterSpacing: '0.06em', textTransform: 'uppercase',
                    cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'border-color 0.2s',
                  }}
                  onMouseEnter={e => e.target.style.borderColor = '#323232'}
                  onMouseLeave={e => e.target.style.borderColor = '#C8C8B4'}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    flex: 1, backgroundColor: '#323232', color: '#DDDDCC',
                    border: 'none', padding: '12px', fontSize: '13px', fontWeight: '600',
                    letterSpacing: '0.08em', textTransform: 'uppercase',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    opacity: submitting ? 0.6 : 1,
                    fontFamily: 'inherit', transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={e => { if (!submitting) e.target.style.backgroundColor = '#1a1a1a'; }}
                  onMouseLeave={e => { if (!submitting) e.target.style.backgroundColor = '#323232'; }}
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}