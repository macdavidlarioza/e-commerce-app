import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';
import ConfirmModal from '../../components/ConfirmModal';

const inputStyle = {
  width: '100%',
  backgroundColor: '#E8E8D8',
  border: '1px solid #C8C8B4',
  padding: '10px 12px',
  fontSize: '13px',
  color: '#323232',
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: '11px',
  color: '#6B6B5A',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  display: 'block',
  marginBottom: '6px',
};

const btnPrimary = {
  backgroundColor: '#323232',
  color: '#DDDDCC',
  border: 'none',
  padding: '10px 24px',
  fontSize: '12px',
  fontWeight: '600',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const btnGhost = {
  backgroundColor: 'transparent',
  color: '#6B6B5A',
  border: '1px solid #C8C8B4',
  padding: '8px 18px',
  fontSize: '12px',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const btnDanger = {
  backgroundColor: 'transparent',
  color: '#8B2020',
  border: '1px solid #8B2020',
  padding: '6px 14px',
  fontSize: '11px',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const sectionCard = {
  backgroundColor: '#E8E8D8',
  border: '1px solid #C8C8B4',
  padding: '28px',
  marginBottom: '24px',
};

const emptyAddress = {
  fullName: '', street: '', city: '',
  province: '', postalCode: '', phone: '', isDefault: false,
};

export default function ProfilePage() {
  // ── Profile state ──
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', email: '' });
  const [passwordForm, setPasswordForm] = useState({ 
    currentPassword: '', 
    newPassword: '',
    confirmPassword: '',
  });
  const [profileMsg, setProfileMsg] = useState(null);
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // ── Address state ──
  const [addresses, setAddresses] = useState([]);
  const [addrLoading, setAddrLoading] = useState(true);
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState(emptyAddress);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [addrMsg, setAddrMsg] = useState(null);
  const [addrSaving, setAddrSaving] = useState(false);

  // ── Active tab ──
  const [activeTab, setActiveTab] = useState('profile');

  // ── Fetch profile ──
  useEffect(() => {
    api.get('/auth/me').then(res => {
      setProfile(res.data);
      setProfileForm({
        firstName: res.data.firstName,
        lastName: res.data.lastName,
        email: res.data.email,
      });
    });
  }, []);

  // ── Fetch addresses ──
  const fetchAddresses = async () => {
    try {
      setAddrLoading(true);
      const res = await api.get('/addresses');
      setAddresses(res.data);
    } catch (err) {
      console.error('Failed to fetch addresses', err);
    } finally {
      setAddrLoading(false);
    }
  };

  useEffect(() => { fetchAddresses(); }, []);

  // ── Profile handlers ──
  const handleProfileSave = async () => {
    setProfileLoading(true);
    setProfileMsg(null);
    try {
      await api.patch('/auth/me', {
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
      });
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSave = async () => {
    setPasswordLoading(true);
    setPasswordMsg(null);
    try {
      await api.patch('/auth/me', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
      setPasswordForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  // ── Address handlers ──
  const handleAddrFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAddrForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleAddrSubmit = async () => {
    setAddrSaving(true);
    setAddrMsg(null);
    try {
      if (editingAddrId) {
        await api.patch(`/addresses/${editingAddrId}`, addrForm);
        setAddrMsg({ type: 'success', text: 'Address updated.' });
      } else {
        await api.post('/addresses', addrForm);
        setAddrMsg({ type: 'success', text: 'Address added.' });
      }
      setShowAddrForm(false);
      setAddrForm(emptyAddress);
      setEditingAddrId(null);
      fetchAddresses();
    } catch (err) {
      setAddrMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save address.' });
    } finally {
      setAddrSaving(false);
    }
  };

  const handleAddrEdit = (addr) => {
    setAddrForm({
      fullName: addr.fullName,
      street: addr.street,
      city: addr.city,
      province: addr.province,
      postalCode: addr.postalCode,
      phone: addr.phone,
      isDefault: addr.isDefault,
    });
    setEditingAddrId(addr.id);
    setShowAddrForm(true);
    setAddrMsg(null);
  };

  const handleAddrDelete = async () => {
    try {
      await api.delete(`/addresses/${deleteAddrModal.addressId}`);
      setDeleteAddrModal({ open: false, addressId: null });
      fetchAddresses();
    } catch (err) {
      alert('Failed to delete address.');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await api.patch(`/addresses/${id}/default`);
      fetchAddresses();
    } catch (err) {
      alert('Failed to set default address.');
    }
  };

  const handleCancelAddrForm = () => {
    setShowAddrForm(false);
    setAddrForm(emptyAddress);
    setEditingAddrId(null);
    setAddrMsg(null);
  };

  const Msg = ({ msg }) => msg ? (
    <p style={{
      fontSize: '12px', marginTop: '12px',
      color: msg.type === 'success' ? '#2A6B3C' : '#8B2020',
    }}>{msg.text}</p>
  ) : null;

  const tabStyle = (tab) => ({
    padding: '10px 24px',
    fontSize: '12px',
    fontWeight: '600',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    fontFamily: 'inherit',
    border: 'none',
    borderBottom: activeTab === tab ? '2px solid #323232' : '2px solid transparent',
    backgroundColor: 'transparent',
    color: activeTab === tab ? '#323232' : '#9B9B8A',
    transition: 'all 0.2s',
  });

  const [deleteAddrModal, setDeleteAddrModal] = useState({ open: false, addressId: null });

  if (!profile) return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />
      <p style={{ padding: '48px 24px', color: '#6B6B5A' }}>Loading...</p>
    </div>
  );

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container-sm" style={{ maxWidth: '720px' }}>
        <h1 style={{
          fontSize: '28px', fontWeight: '700', color: '#323232',
          marginBottom: '8px', letterSpacing: '-0.02em',
        }}>
          My Account
        </h1>
        <p style={{ fontSize: '13px', color: '#6B6B5A', marginBottom: '28px' }}>
          {profile.email}
        </p>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          borderBottom: '1px solid #C8C8B4',
          marginBottom: '28px',
          gap: '4px',
        }}>
          <button style={tabStyle('profile')} onClick={() => setActiveTab('profile')}>
            Profile
          </button>
          <button style={tabStyle('addresses')} onClick={() => setActiveTab('addresses')}>
            Addresses
          </button>
        </div>

        {/* ── PROFILE TAB ── */}
        {activeTab === 'profile' && (
          <>
            {/* Personal Info */}
            <div style={sectionCard}>
              <h2 style={{ fontSize: '14px', fontWeight: '700', color: '#323232', marginBottom: '20px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Personal Information
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>First Name</label>
                  <input
                    style={inputStyle}
                    value={profileForm.firstName}
                    onChange={e => setProfileForm(p => ({ ...p, firstName: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Last Name</label>
                  <input
                    style={inputStyle}
                    value={profileForm.lastName}
                    onChange={e => setProfileForm(p => ({ ...p, lastName: e.target.value }))}
                  />
                </div>
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={labelStyle}>Email</label>
                <input style={{ ...inputStyle, opacity: 0.6, cursor: 'not-allowed' }} value={profileForm.email} disabled />
                <p style={{ fontSize: '11px', color: '#9B9B8A', marginTop: '4px' }}>Email cannot be changed.</p>
              </div>
              <button
                onClick={handleProfileSave}
                disabled={profileLoading}
                style={{ ...btnPrimary, opacity: profileLoading ? 0.6 : 1 }}
                onMouseEnter={e => { if (!profileLoading) e.target.style.backgroundColor = '#1a1a1a'; }}
                onMouseLeave={e => e.target.style.backgroundColor = '#323232'}
              >
                {profileLoading ? 'Saving...' : 'Save Changes'}
              </button>
              <Msg msg={profileMsg} />
            </div>

            {/* Change Password */}
            <div style={sectionCard}>
              <h2 style={{ fontSize: '14px', fontWeight: '700', color: '#323232', marginBottom: '20px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Change Password
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
                <div>
                  <label style={labelStyle}>Current Password</label>
                  <input
                    type="password"
                    style={inputStyle}
                    value={passwordForm.currentPassword}
                    onChange={e => setPasswordForm(p => ({ ...p, currentPassword: e.target.value }))}
                  />
                </div>
                <div>
                  <label style={labelStyle}>New Password</label>
                  <input
                    type="password"
                    style={inputStyle}
                    value={passwordForm.newPassword}
                    onChange={e => setPasswordForm(p => ({ ...p, newPassword: e.target.value }))}
                  />
                  {/* Password rules */}
                  {passwordForm.newPassword && (
                    <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {[
                        { test: passwordForm.newPassword.length >= 8, text: 'At least 8 characters' },
                        { test: /[A-Z]/.test(passwordForm.newPassword), text: 'At least 1 uppercase letter' },
                        { test: /[0-9]/.test(passwordForm.newPassword), text: 'At least 1 number' },
                        { test: /[^A-Za-z0-9]/.test(passwordForm.newPassword), text: 'At least 1 special character' },
                      ].map((rule, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '11px', color: rule.test ? '#2A6B3C' : '#8B2020' }}>
                            {rule.test ? '✓' : '✕'}
                          </span>
                          <span style={{ fontSize: '11px', color: rule.test ? '#2A6B3C' : '#8B2020' }}>
                            {rule.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label style={labelStyle}>Confirm New Password</label>
                  <input
                    type="password"
                    style={inputStyle}
                    value={passwordForm.confirmPassword}
                    onChange={e => setPasswordForm(p => ({ ...p, confirmPassword: e.target.value }))}
                  />
                  {passwordForm.confirmPassword && (
                    <p style={{
                      fontSize: '11px', marginTop: '6px',
                      color: passwordForm.newPassword === passwordForm.confirmPassword ? '#2A6B3C' : '#8B2020',
                    }}>
                      {passwordForm.newPassword === passwordForm.confirmPassword ? '✓ Passwords match' : '✕ Passwords do not match'}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={handlePasswordSave}
                disabled={
                  passwordLoading ||
                  !passwordForm.currentPassword ||
                  !passwordForm.newPassword ||
                  !passwordForm.confirmPassword ||
                  passwordForm.newPassword !== passwordForm.confirmPassword ||
                  passwordForm.newPassword.length < 8 ||
                  !/[A-Z]/.test(passwordForm.newPassword) ||
                  !/[0-9]/.test(passwordForm.newPassword) ||
                  !/[^A-Za-z0-9]/.test(passwordForm.newPassword)
                }
                style={{
                  ...btnPrimary,
                  opacity: passwordLoading ? 0.6 : 1,
                  cursor: passwordLoading ? 'not-allowed' : 'pointer',
                }}
                onMouseEnter={e => { if (!passwordLoading) e.target.style.backgroundColor = '#1a1a1a'; }}
                onMouseLeave={e => e.target.style.backgroundColor = '#323232'}
              >
                {passwordLoading ? 'Saving...' : 'Change Password'}
              </button>
              <Msg msg={passwordMsg} />
            </div>
          </>
        )}

        {/* ── ADDRESSES TAB ── */}
        {activeTab === 'addresses' && (
          <>
            {/* Address Form */}
            {showAddrForm && (
              <div style={sectionCard}>
                <h2 style={{ fontSize: '14px', fontWeight: '700', color: '#323232', marginBottom: '20px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  {editingAddrId ? 'Edit Address' : 'Add New Address'}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={labelStyle}>Full Name</label>
                    <input name="fullName" style={inputStyle} value={addrForm.fullName} onChange={handleAddrFormChange} placeholder="Juan Dela Cruz" />
                  </div>
                  <div>
                    <label style={labelStyle}>Street Address</label>
                    <input name="street" style={inputStyle} value={addrForm.street} onChange={handleAddrFormChange} placeholder="123 Rizal St., Barangay San Jose" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={labelStyle}>City / Municipality</label>
                      <input name="city" style={inputStyle} value={addrForm.city} onChange={handleAddrFormChange} placeholder="Manila" />
                    </div>
                    <div>
                      <label style={labelStyle}>Province</label>
                      <input name="province" style={inputStyle} value={addrForm.province} onChange={handleAddrFormChange} placeholder="Metro Manila" />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={labelStyle}>Postal Code</label>
                      <input name="postalCode" style={inputStyle} value={addrForm.postalCode} onChange={handleAddrFormChange} placeholder="1000" />
                    </div>
                    <div>
                      <label style={labelStyle}>Phone Number</label>
                      <input name="phone" style={inputStyle} value={addrForm.phone} onChange={handleAddrFormChange} placeholder="09XXXXXXXXX" />
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      name="isDefault"
                      checked={addrForm.isDefault}
                      onChange={handleAddrFormChange}
                      style={{ accentColor: '#323232', width: '16px', height: '16px' }}
                    />
                    <span style={{ fontSize: '13px', color: '#6B6B5A' }}>Set as default address</span>
                  </label>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                  <button
                    onClick={handleAddrSubmit}
                    disabled={addrSaving}
                    style={{ ...btnPrimary, opacity: addrSaving ? 0.6 : 1 }}
                    onMouseEnter={e => { if (!addrSaving) e.target.style.backgroundColor = '#1a1a1a'; }}
                    onMouseLeave={e => e.target.style.backgroundColor = '#323232'}
                  >
                    {addrSaving ? 'Saving...' : editingAddrId ? 'Update Address' : 'Save Address'}
                  </button>
                  <button
                    onClick={handleCancelAddrForm}
                    style={btnGhost}
                    onMouseEnter={e => e.target.style.borderColor = '#323232'}
                    onMouseLeave={e => e.target.style.borderColor = '#C8C8B4'}
                  >
                    Cancel
                  </button>
                </div>
                <Msg msg={addrMsg} />
              </div>
            )}

            {/* Add Address Button */}
            {!showAddrForm && (
              <div style={{ marginBottom: '20px' }}>
                <button
                  onClick={() => { setShowAddrForm(true); setAddrMsg(null); }}
                  style={btnPrimary}
                  onMouseEnter={e => e.target.style.backgroundColor = '#1a1a1a'}
                  onMouseLeave={e => e.target.style.backgroundColor = '#323232'}
                >
                  + Add New Address
                </button>
                {addrMsg && <Msg msg={addrMsg} />}
              </div>
            )}

            {/* Address List */}
            {addrLoading ? (
              <p style={{ color: '#6B6B5A', fontSize: '13px' }}>Loading addresses...</p>
            ) : addresses.length === 0 ? (
              <div style={{
                ...sectionCard,
                textAlign: 'center', padding: '48px',
              }}>
                <p style={{ color: '#9B9B8A', fontSize: '13px' }}>
                  You have no saved addresses yet.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {addresses.map(addr => (
                  <div key={addr.id} style={{
                    ...sectionCard,
                    marginBottom: 0,
                    borderColor: addr.isDefault ? '#323232' : '#C8C8B4',
                    position: 'relative',
                  }}>
                    {/* Default badge */}
                    {addr.isDefault && (
                      <span style={{
                        position: 'absolute', top: '16px', right: '16px',
                        backgroundColor: '#323232', color: '#DDDDCC',
                        fontSize: '10px', fontWeight: '700',
                        letterSpacing: '0.08em', textTransform: 'uppercase',
                        padding: '3px 8px',
                      }}>
                        Default
                      </span>
                    )}

                    <p style={{ fontWeight: '700', color: '#323232', fontSize: '14px', marginBottom: '6px' }}>
                      {addr.fullName}
                    </p>
                    <p style={{ fontSize: '13px', color: '#6B6B5A', lineHeight: '1.6' }}>
                      {addr.street}<br />
                      {addr.city}, {addr.province} {addr.postalCode}<br />
                      {addr.phone}
                    </p>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleAddrEdit(addr)}
                        style={btnGhost}
                        onMouseEnter={e => e.target.style.borderColor = '#323232'}
                        onMouseLeave={e => e.target.style.borderColor = '#C8C8B4'}
                      >
                        Edit
                      </button>
                      {!addr.isDefault && (
                        <button
                          onClick={() => handleSetDefault(addr.id)}
                          style={btnGhost}
                          onMouseEnter={e => e.target.style.borderColor = '#323232'}
                          onMouseLeave={e => e.target.style.borderColor = '#C8C8B4'}
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        onClick={() => setDeleteAddrModal({ open: true, addressId: addr.id })}
                        style={btnDanger}
                        onMouseEnter={e => e.target.style.backgroundColor = '#8B2020'}
                        onMouseLeave={e => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = '#8B2020'; }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <ConfirmModal
        isOpen={deleteAddrModal.open}
        title="Delete Address"
        message="Are you sure you want to delete this address? This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        danger={true}
        onConfirm={handleAddrDelete}
        onCancel={() => setDeleteAddrModal({ open: false, addressId: null })}
      />
    </div>
  );
}