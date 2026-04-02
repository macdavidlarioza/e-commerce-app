import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1800&q=80';

const pillars = [
  {
    label: 'Curated Selection',
    desc: 'Every piece is handpicked for quality, fit, and lasting style.',
  },
  {
    label: 'Timeless Design',
    desc: 'We believe great clothing transcends seasons and trends.',
  },
  {
    label: 'Thoughtful Craft',
    desc: 'Details matter. From stitching to finish, nothing is overlooked.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // If logged in go to store, otherwise go to login
  const shopDestination = user ? '/store' : '/login';

  const handleShopClick = () => navigate(shopDestination);

  return (
    <div style={{ minHeight: '100svh', backgroundColor: '#DDDDCC' }}>
      <Navbar />

      {/* ── Hero ── */}
      <section style={{ position: 'relative', height: 'calc(100svh - 56px)', overflow: 'hidden', backgroundColor: '#2a2a2a' }}>

        {/* Background image */}
        <img
          src={HERO_IMAGE}
          alt="macbid hero"
          onLoad={() => setImgLoaded(true)}
          style={{
            position: 'absolute', inset: 0,
            width: '100%', height: '100%',
            objectFit: 'cover', objectPosition: 'center 20%',
            opacity: imgLoaded ? 1 : 0,
            transition: 'opacity 0.6s ease',
          }}
        />

        {/* Dark overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.62) 100%)',
        }} />

        {/* Hero content */}
        <div style={{
          position: 'relative', zIndex: 1,
          height: '100%',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          textAlign: 'center',
          padding: '0 24px',
          gap: '24px',
        }}>
          <p style={{
            fontSize: '11px', letterSpacing: '0.22em',
            textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)',
            fontWeight: '500',
          }}>
            New Collection — 2025
          </p>

          <h1 style={{
            fontSize: 'clamp(40px, 7vw, 86px)',
            fontWeight: '700',
            color: '#FFFFFF',
            letterSpacing: '-0.03em',
            lineHeight: '1.05',
            maxWidth: '820px',
            margin: 0,
          }}>
            Wear What<br />Matters.
          </h1>

          <p style={{
            fontSize: 'clamp(14px, 1.6vw, 17px)',
            color: 'rgba(255,255,255,0.72)',
            maxWidth: '440px',
            lineHeight: '1.7',
            letterSpacing: '0.01em',
          }}>
            Minimal silhouettes, premium materials, and clothing
            designed to outlast every trend.
          </p>

          {/* CTA — routes based on auth state */}
          <button
            onClick={handleShopClick}
            style={{
              marginTop: '8px',
              display: 'inline-block',
              backgroundColor: '#DDDDCC',
              color: '#323232',
              padding: '14px 40px',
              fontSize: '12px',
              fontWeight: '700',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              border: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'background-color 0.25s, color 0.25s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#323232';
              e.currentTarget.style.color = '#DDDDCC';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = '#DDDDCC';
              e.currentTarget.style.color = '#323232';
            }}
          >
            Shop Now
          </button>
        </div>

        {/* Scroll hint */}
        <div style={{
          position: 'absolute', bottom: '32px', left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
          opacity: scrolled ? 0 : 1, transition: 'opacity 0.4s',
          pointerEvents: 'none',
        }}>
          <span style={{
            fontSize: '10px', letterSpacing: '0.14em',
            color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase',
          }}>
            Scroll
          </span>
          <div style={{
            width: '1px', height: '40px',
            background: 'linear-gradient(to bottom, rgba(255,255,255,0.45), transparent)',
          }} />
        </div>
      </section>

      {/* ── Pillars strip ── */}
      <section style={{ backgroundColor: '#323232', padding: '56px 24px' }}>
        <div
          className="pillars-grid"
          style={{
            maxWidth: '1100px', margin: '0 auto',
            display: 'grid',
            gap: '1px',
            backgroundColor: '#444',
          }}
        >
          {pillars.map((p, i) => (
            <div key={i} style={{
              backgroundColor: '#323232',
              padding: '36px 40px',
              display: 'flex', flexDirection: 'column', gap: '10px',
            }}>
              <div style={{ width: '24px', height: '1px', backgroundColor: '#DDDDCC', marginBottom: '4px' }} />
              <h3 style={{
                fontSize: '14px', fontWeight: '600',
                color: '#DDDDCC', letterSpacing: '0.04em',
                textTransform: 'uppercase', margin: 0,
              }}>
                {p.label}
              </h3>
              <p style={{ fontSize: '13px', color: '#888878', lineHeight: '1.7', margin: 0 }}>
                {p.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Editorial band ── */}
      <section style={{ padding: '96px 24px', backgroundColor: '#DDDDCC' }}>
        <div style={{
          maxWidth: '680px', margin: '0 auto',
          textAlign: 'center',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '28px',
        }}>
          <p style={{
            fontSize: '11px', letterSpacing: '0.2em',
            textTransform: 'uppercase', color: '#9B9B8A',
          }}>
            About macbid
          </p>
          <h2 style={{
            fontSize: 'clamp(24px, 4vw, 40px)',
            fontWeight: '700', color: '#323232',
            letterSpacing: '-0.02em', lineHeight: '1.2', margin: 0,
          }}>
            Built for people who care about what they wear.
          </h2>
          <p style={{ fontSize: '15px', color: '#6B6B5A', lineHeight: '1.8', maxWidth: '520px' }}>
            macbid is a single-store fashion label focused on doing one thing well —
            clothing that fits beautifully, feels premium, and stays relevant
            long after the season ends.
          </p>

          {/* Also routes based on auth state */}
          <button
            onClick={handleShopClick}
            style={{
              marginTop: '8px',
              backgroundColor: 'transparent',
              color: '#323232',
              border: '1px solid #323232',
              padding: '12px 36px',
              fontSize: '12px', fontWeight: '700',
              letterSpacing: '0.1em', textTransform: 'uppercase',
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all 0.25s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = '#323232';
              e.currentTarget.style.color = '#DDDDCC';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#323232';
            }}
          >
            Browse Collection
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ backgroundColor: '#2A2A2A', padding: '40px 24px' }}>
        <div style={{
          maxWidth: '1100px', margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: '16px',
        }}>
          <span style={{
            fontSize: '16px', fontWeight: '700',
            letterSpacing: '0.1em', textTransform: 'uppercase', color: '#DDDDCC',
          }}>
            macbid
          </span>
          <p style={{ fontSize: '12px', color: '#555545', margin: 0 }}>
            © {new Date().getFullYear()} macbid. All rights reserved.
          </p>
          <button
            onClick={handleShopClick}
            style={{
              background: 'none', border: 'none',
              fontSize: '12px', color: '#888878',
              cursor: 'pointer', fontFamily: 'inherit',
              letterSpacing: '0.06em', textTransform: 'uppercase',
              transition: 'color 0.2s', padding: 0,
            }}
            onMouseEnter={e => e.target.style.color = '#DDDDCC'}
            onMouseLeave={e => e.target.style.color = '#888878'}
          >
            Shop →
          </button>
        </div>
      </footer>
    </div>
  );
}