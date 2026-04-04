import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import macbidLogo from '../../images/macbid-logo.png';

export default function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email ?? '';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  // Redirect if no email was passed
  useEffect(() => {
    if (!email) navigate('/login', { replace: true });
  }, []);

  // Countdown timer for resend button
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (index, value) => {
    // Only allow single digits
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // take only last character
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // On backspace, clear current and focus previous
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const newOtp = [...otp];
    pasted.split('').forEach((char, i) => {
      if (i < 6) newOtp[i] = char;
    });
    setOtp(newOtp);
    // Focus the last filled input
    const lastIndex = Math.min(pasted.length, 5);
    inputRefs.current[lastIndex]?.focus();
  };

  const handleVerify = async () => {
    const otpString = otp.join('');
    if (otpString.length < 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await api.post('/auth/verify-otp', { email, otp: otpString });
      setSuccess('Account verified! Redirecting to login...');
      setTimeout(() => navigate('/login', { replace: true }), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError(null);
    try {
      await api.post('/auth/resend-otp', { email });
      setCountdown(60);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      setSuccess('A new code has been sent to your email.');
      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const inputStyle = {
    width: '48px',
    height: '56px',
    textAlign: 'center',
    fontSize: '22px',
    fontWeight: '700',
    fontFamily: 'inherit',
    backgroundColor: '#E8E8D8',
    border: '1px solid #C8C8B4',
    color: '#323232',
    outline: 'none',
    transition: 'border-color 0.2s',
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

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <img src={macbidLogo} alt="macbid logo" style={{ height: '48px', width: 'auto', marginBottom: '8px' }} />
            <h1 style={{
              fontSize: '28px', fontWeight: '700', color: '#323232',
              letterSpacing: '0.12em', textTransform: 'uppercase',
            }}>
              macbid
            </h1>
          <p style={{ fontSize: '11px', color: '#9B9B8A', letterSpacing: '0.08em', marginTop: '4px' }}>
            FASHION & CLOTHING
          </p>
        </div>

        {/* Card */}
        <div style={{
          backgroundColor: '#E8E8D8',
          border: '1px solid #C8C8B4',
          padding: '36px 32px',
        }}>
          <h2 style={{
            fontSize: '16px', fontWeight: '700', color: '#323232',
            letterSpacing: '0.04em', textTransform: 'uppercase',
            marginBottom: '8px',
          }}>
            Verify Your Email
          </h2>
          <p style={{ fontSize: '13px', color: '#6B6B5A', marginBottom: '6px', lineHeight: '1.6' }}>
            We sent a 6-digit code to:
          </p>
          <p style={{
            fontSize: '13px', fontWeight: '700', color: '#323232',
            marginBottom: '28px', wordBreak: 'break-all',
          }}>
            {email}
          </p>

          {/* OTP Input Boxes */}
          <div style={{
            display: 'flex', gap: '8px',
            justifyContent: 'center', marginBottom: '24px',
          }}>
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                onPaste={handlePaste}
                style={{
                  ...inputStyle,
                  borderColor: digit ? '#323232' : '#C8C8B4',
                }}
                onFocus={e => e.target.style.borderColor = '#323232'}
                onBlur={e => e.target.style.borderColor = digit ? '#323232' : '#C8C8B4'}
              />
            ))}
          </div>

          {/* Error / Success */}
          {error && (
            <p style={{
              fontSize: '12px', color: '#8B2020',
              marginBottom: '16px', textAlign: 'center',
            }}>
              {error}
            </p>
          )}
          {success && (
            <p style={{
              fontSize: '12px', color: '#2A6B3C',
              marginBottom: '16px', textAlign: 'center',
            }}>
              {success}
            </p>
          )}

          {/* Verify Button */}
          <button
            onClick={handleVerify}
            disabled={loading}
            style={{
              width: '100%',
              backgroundColor: loading ? '#C8C8B4' : '#323232',
              color: loading ? '#9B9B8A' : '#DDDDCC',
              border: 'none', padding: '13px',
              fontSize: '12px', fontWeight: '600',
              letterSpacing: '0.08em', textTransform: 'uppercase',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              marginBottom: '16px',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={e => { if (!loading) e.target.style.backgroundColor = '#1a1a1a'; }}
            onMouseLeave={e => { if (!loading) e.target.style.backgroundColor = '#323232'; }}
          >
            {loading ? 'Verifying...' : 'Verify Account'}
          </button>

          {/* Resend */}
          <div style={{ textAlign: 'center' }}>
            {canResend ? (
              <button
                onClick={handleResend}
                disabled={resending}
                style={{
                  background: 'none', border: 'none',
                  color: '#323232', fontSize: '12px',
                  cursor: 'pointer', fontFamily: 'inherit',
                  letterSpacing: '0.04em', textDecoration: 'underline',
                  opacity: resending ? 0.6 : 1,
                }}
              >
                {resending ? 'Sending...' : 'Resend Code'}
              </button>
            ) : (
              <p style={{ fontSize: '12px', color: '#9B9B8A' }}>
                Resend code in{' '}
                <span style={{ color: '#323232', fontWeight: '700' }}>
                  {countdown}s
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Back to login */}
        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '12px', color: '#9B9B8A' }}>
          Wrong email?{' '}
          <button
            onClick={() => navigate('/login')}
            style={{
              background: 'none', border: 'none',
              color: '#6B6B5A', fontSize: '12px',
              cursor: 'pointer', fontFamily: 'inherit',
              textDecoration: 'underline', padding: 0,
            }}
          >
            Go back
          </button>
        </p>
      </div>
    </div>
  );
}