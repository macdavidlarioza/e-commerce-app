import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import api from '../../api/axios';

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { order, clientKey, paymentIntentId, total } = location.state ?? {};

  const [paymentMethod, setPaymentMethod] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  // If accessed directly without order state, redirect to cart
  useEffect(() => {
    if (!order || !clientKey) {
      navigate('/cart', { replace: true });
    }
  }, []);

  if (!order || !clientKey) return null;

  const methodCard = (method, label, description) => {
    const isSelected = paymentMethod === method;
    return (
      <label style={{
        display: 'flex', gap: '14px', alignItems: 'center',
        padding: '16px 20px',
        border: '1px solid',
        borderColor: isSelected ? '#323232' : '#C8C8B4',
        backgroundColor: isSelected ? '#DEDED0' : '#E8E8D8',
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}>
        <input
          type="radio"
          name="paymentMethod"
          value={method}
          checked={isSelected}
          onChange={() => setPaymentMethod(method)}
          style={{ accentColor: '#323232' }}
        />
        <div>
          <p style={{ fontWeight: '700', color: '#323232', fontSize: '13px', marginBottom: '2px' }}>
            {label}
          </p>
          <p style={{ fontSize: '12px', color: '#6B6B5A' }}>{description}</p>
        </div>
      </label>
    );
  };

  const handlePay = async () => {
    if (!paymentMethod) {
      setError('Please select a payment method.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      // Step 1 — Create a PaymentMethod on PayMongo
      const pmRes = await fetch('https://api.paymongo.com/v1/payment_methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: {
            attributes: {
              type: paymentMethod,
              billing: {
                name: 'macbid customer',
              },
            },
          },
        }),
      });

      const pmData = await pmRes.json();

      if (pmData.errors) {
        setError(pmData.errors[0]?.detail || 'Failed to create payment method.');
        setProcessing(false);
        return;
      }

      const paymentMethodId = pmData.data.id;

      // Step 2 — Attach the PaymentMethod to the PaymentIntent
      const publicKey = import.meta.env.VITE_PAYMONGO_PUBLIC_KEY;
      const encoded = btoa(`${publicKey}:`);

      const attachRes = await fetch(
        `https://api.paymongo.com/v1/payment_intents/${paymentIntentId}/attach`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Basic ${encoded}`,
          },
          body: JSON.stringify({
            data: {
              attributes: {
                payment_method: paymentMethodId,
                client_key: clientKey,
                return_url: `${window.location.origin}/order-success?order_id=${order.id}`,
              },
            },
          }),
        }
      );

      const attachData = await attachRes.json();

      if (attachData.errors) {
        setError(attachData.errors[0]?.detail || 'Failed to attach payment method.');
        setProcessing(false);
        return;
      }

      const intentStatus = attachData.data?.attributes?.status;
      const nextAction = attachData.data?.attributes?.next_action;

      // Step 3 — Handle the result
      if (intentStatus === 'succeeded') {
        // Payment went through immediately (e.g. card)
        navigate(`/order-success?order_id=${order.id}`, { replace: true });
      } else if (nextAction?.type === 'redirect') {
        // GCash / Maya — redirect to their payment page
        window.location.href = nextAction.redirect.url;
      } else {
        setError('Unexpected payment status. Please try again.');
        setProcessing(false);
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      <div className="page-container-sm" style={{ maxWidth: '520px' }}>
        <h1 style={{
          fontSize: '28px', fontWeight: '700', color: '#323232',
          marginBottom: '8px', letterSpacing: '-0.02em',
        }}>
          Payment
        </h1>
        <p style={{ fontSize: '13px', color: '#6B6B5A', marginBottom: '32px' }}>
          Order #{order.id.slice(-8).toUpperCase()}
        </p>

        {/* Amount */}
        <div style={{
          backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
          padding: '20px 24px', marginBottom: '24px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontSize: '13px', color: '#6B6B5A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Amount Due
          </span>
          <span style={{ fontSize: '24px', fontWeight: '700', color: '#323232' }}>
            ₱{Number(total).toFixed(2)}
          </span>
        </div>

        {/* Payment Methods */}
        <div style={{
          backgroundColor: '#E8E8D8', border: '1px solid #C8C8B4',
          padding: '28px', marginBottom: '24px',
        }}>
          <h2 style={{
            fontSize: '14px', fontWeight: '700', color: '#323232',
            letterSpacing: '0.04em', textTransform: 'uppercase', marginBottom: '16px',
          }}>
            Select Payment Method
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {methodCard('gcash', 'GCash', 'Pay via GCash e-wallet')}
            {methodCard('paymaya', 'Maya', 'Pay via Maya e-wallet')}
            {methodCard('card', 'Credit / Debit Card', 'Visa, Mastercard, JCB')}
          </div>
        </div>

        {error && (
          <p style={{ fontSize: '12px', color: '#8B2020', marginBottom: '16px' }}>{error}</p>
        )}

        <button
          onClick={handlePay}
          disabled={processing}
          style={{
            width: '100%',
            backgroundColor: processing ? '#C8C8B4' : '#323232',
            color: processing ? '#9B9B8A' : '#DDDDCC',
            border: 'none', padding: '16px',
            fontSize: '13px', fontWeight: '600',
            letterSpacing: '0.08em', textTransform: 'uppercase',
            cursor: processing ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            transition: 'background-color 0.2s',
          }}
          onMouseEnter={e => { if (!processing) e.target.style.backgroundColor = '#1a1a1a'; }}
          onMouseLeave={e => { if (!processing) e.target.style.backgroundColor = '#323232'; }}
        >
          {processing ? 'Processing...' : `Pay ₱${Number(total).toFixed(2)}`}
        </button>

        <p style={{ fontSize: '11px', color: '#9B9B8A', marginTop: '12px', textAlign: 'center' }}>
          Payments are securely processed by PayMongo.
        </p>
      </div>
    </div>
  );
}