import { useEffect } from 'react';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  danger = false,
}) {
  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape' && isOpen) onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    // Overlay
    <div
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      {/* Modal Card */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          backgroundColor: '#E8E8D8',
          border: '1px solid #C8C8B4',
          padding: '32px',
          width: '100%',
          maxWidth: '400px',
          position: 'relative',
        }}
      >
        {/* Title */}
        <h2 style={{
          fontSize: '16px',
          fontWeight: '700',
          color: '#323232',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          marginBottom: '12px',
        }}>
          {title}
        </h2>

        {/* Message */}
        <p style={{
          fontSize: '13px',
          color: '#6B6B5A',
          lineHeight: '1.6',
          marginBottom: '28px',
        }}>
          {message}
        </p>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          {/* Cancel */}
          <button
            onClick={onCancel}
            style={{
              backgroundColor: 'transparent',
              color: '#6B6B5A',
              border: '1px solid #C8C8B4',
              padding: '10px 20px',
              fontSize: '12px',
              fontWeight: '600',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              e.target.style.borderColor = '#323232';
              e.target.style.color = '#323232';
            }}
            onMouseLeave={e => {
              e.target.style.borderColor = '#C8C8B4';
              e.target.style.color = '#6B6B5A';
            }}
          >
            {cancelLabel}
          </button>

          {/* Confirm */}
          <button
            onClick={onConfirm}
            style={{
              backgroundColor: danger ? '#8B2020' : '#323232',
              color: '#DDDDCC',
              border: 'none',
              padding: '10px 20px',
              fontSize: '12px',
              fontWeight: '600',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background-color 0.15s',
            }}
            onMouseEnter={e => {
              e.target.style.backgroundColor = danger ? '#6B1010' : '#1a1a1a';
            }}
            onMouseLeave={e => {
              e.target.style.backgroundColor = danger ? '#8B2020' : '#323232';
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}