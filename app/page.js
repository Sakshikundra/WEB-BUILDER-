'use client';

import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';
import { useState, useEffect } from 'react';

const PROMPTS = [
  'a SaaS landing page with pricing and testimonials',
  'a personal portfolio for a UI/UX designer',
  'a dark mode analytics dashboard',
  'a restaurant website with a menu and booking form',
  'a startup homepage with features and a CTA',
];

function useTypewriter(words, speed = 60, pause = 1800) {
  const [display, setDisplay] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIdx];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        if (charIdx + 1 === current.length) {
          setTimeout(() => setDeleting(true), pause);
        } else {
          setCharIdx((c) => c + 1);
        }
      } else {
        setDisplay(current.slice(0, charIdx - 1));
        if (charIdx - 1 === 0) {
          setDeleting(false);
          setWordIdx((w) => (w + 1) % words.length);
          setCharIdx(0);
        } else {
          setCharIdx((c) => c - 1);
        }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);

  return display;
}

const FEATURES = [
  {
    title: 'No code required',
    desc: 'Write what you want in plain language. WebBuilder turns your description into a complete, production-ready webpage.',
  },
  {
    title: 'Live preview',
    desc: 'Your website appears as it is being built. No waiting, no refreshing — just watch it come together in real time.',
  },
  {
    title: 'Clean output',
    desc: 'Every page is exported as pure HTML, CSS, and JavaScript. Ready to copy, download, or drop into any project.',
  },
  {
    title: 'Responsive by default',
    desc: 'Every generated site is built for all screen sizes — desktop, tablet, and mobile — without any extra work.',
  },
];

const STEPS = [
  { n: '01', title: 'Describe your page', desc: 'Type what you want — a sentence, a paragraph, or a detailed spec. There is no wrong way to describe it.' },
  { n: '02', title: 'Watch it build', desc: 'WebBuilder generates a complete webpage with layout, styling, and content in seconds.' },
  { n: '03', title: 'Export and ship', desc: 'Copy the clean HTML code or share a preview link. No account needed to preview.' },
];

const DEMO_HTML = `<!DOCTYPE html>
<html>
<head>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: system-ui; background:#0a0a12; color:#f0f0f0; min-height:100vh; }
  nav { display:flex; justify-content:space-between; align-items:center; padding:20px 40px; border-bottom:1px solid #1e1e2e; }
  .logo { font-weight:800; font-size:20px; color:#e8ff4d; }
  nav ul { display:flex; gap:24px; list-style:none; }
  nav ul li a { color:#888; text-decoration:none; font-size:14px; }
  .hero { text-align:center; padding:100px 20px; }
  h1 { font-size:56px; font-weight:800; line-height:1.1; margin-bottom:24px; }
  .grad { background:linear-gradient(90deg,#e8ff4d,#ff4d6d); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
  p { color:#888; font-size:18px; max-width:500px; margin:0 auto 40px; line-height:1.6; }
  .btn { background:#e8ff4d; color:#000; border:none; padding:16px 36px; border-radius:100px; font-size:16px; font-weight:700; cursor:pointer; }
</style>
</head>
<body>
  <nav>
    <div class="logo">AnalyticsPro</div>
    <ul><li><a href="#">Features</a></li><li><a href="#">Pricing</a></li><li><a href="#">Docs</a></li></ul>
    <button class="btn" style="padding:10px 20px;font-size:13px;">Get Started</button>
  </nav>
  <div class="hero">
    <h1>Data insights<br><span class="grad">made beautiful</span></h1>
    <p>Turn your raw numbers into stunning dashboards your whole team will love in minutes.</p>
    <button class="btn">Start free trial</button>
  </div>
</body>
</html>`;

export default function HomePage() {
  const typed = useTypewriter(PROMPTS);
  const [scrolled, setScrolled] = useState(false);
  const [heroInput, setHeroInput] = useState('');  // real user input
  const [focused, setFocused] = useState(false);

  const goToBuilder = () => {
    const q = heroInput.trim();
    if (q) {
      window.location.href = `/builder?prompt=${encodeURIComponent(q)}`;
    } else {
      window.location.href = '/builder';
    }
  };

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', overflowX: 'hidden' }}>

      {/* Navbar */}
      <nav style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 40px',
        height: '64px',
        background: scrolled ? 'rgba(8,8,8,0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'all 0.3s ease',
      }}>
        <a href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#e8ff4d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontSize: '17px', fontWeight: 800, color: '#f0f0f0', letterSpacing: '-0.4px' }}>
            Web<span style={{ color: 'var(--accent)' }}>Builder</span>
          </span>
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          {['Features', 'How it works', 'Pricing'].map((link) => (
            <a key={link} href={`#${link.toLowerCase().replace(/ /g, '-')}`} style={{
              color: 'var(--text-2)', fontSize: '14px', textDecoration: 'none',
              fontWeight: 500, transition: 'color 0.2s',
            }}
              onMouseEnter={(e) => (e.target.style.color = '#f0f0f0')}
              onMouseLeave={(e) => (e.target.style.color = 'var(--text-2)')}>
              {link}
            </a>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <SignedOut>
            <SignInButton mode="redirect">
              <button style={{
                background: 'transparent', border: '1px solid var(--border-2)',
                color: 'var(--text-2)', padding: '8px 18px', borderRadius: '100px',
                fontSize: '14px', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                transition: 'all 0.2s',
              }}
                onMouseEnter={(e) => { e.target.style.borderColor = '#666'; e.target.style.color = '#f0f0f0'; }}
                onMouseLeave={(e) => { e.target.style.borderColor = 'var(--border-2)'; e.target.style.color = 'var(--text-2)'; }}>
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="redirect">
              <button style={{
                background: 'var(--accent)', color: '#000', border: 'none',
                padding: '9px 20px', borderRadius: '100px', fontSize: '14px',
                fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
              }}
                onMouseEnter={(e) => (e.target.style.opacity = '0.88')}
                onMouseLeave={(e) => (e.target.style.opacity = '1')}>
                Get Started
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <a href="/builder" style={{
              background: 'var(--accent)', color: '#000', padding: '9px 20px',
              borderRadius: '100px', fontSize: '14px', fontWeight: 700, textDecoration: 'none',
            }}>
              Open Builder
            </a>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 24px 80px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
          width: '700px', height: '400px',
          background: 'radial-gradient(ellipse, rgba(232,255,77,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <h1 style={{
          fontSize: 'clamp(40px, 7vw, 86px)',
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-2px',
          marginBottom: '24px',
          maxWidth: '900px',
          animation: 'fadeUp 0.6s ease both',
        }}>
          Describe a website.
          <br />
          <span style={{
            background: 'linear-gradient(90deg, var(--accent) 0%, #ff9500 60%, var(--accent2) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            Watch it get built.
          </span>
        </h1>

        <p style={{
          fontSize: '18px', color: 'var(--text-2)', maxWidth: '500px',
          lineHeight: 1.7, marginBottom: '40px',
          animation: 'fadeUp 0.6s ease 0.1s both',
        }}>
          No code. No templates. Type what you want and get a complete, beautiful, ready-to-use webpage in seconds.
        </p>

        {/* Hero input bar */}
        <div style={{
          width: '100%', maxWidth: '660px',
          background: 'var(--surface-1)', border: `1px solid ${focused ? 'var(--accent)' : 'var(--border-2)'}`,
          borderRadius: 'var(--radius-lg)', padding: '8px 8px 8px 18px',
          display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px',
          boxShadow: '0 0 0 1px rgba(232,255,77,0.04), 0 24px 48px rgba(0,0,0,0.4)',
          animation: 'fadeUp 0.6s ease 0.2s both',
          transition: 'border-color 0.2s',
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
            background: 'var(--accent)', display: 'inline-block',
            animation: heroInput ? 'none' : 'glow 2s infinite',
          }} />
          <input
            type="text"
            value={heroInput}
            onChange={(e) => setHeroInput(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => { if (e.key === 'Enter') goToBuilder(); }}
            placeholder={`Build me ${typed}...`}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--text-1)', fontSize: '15px', fontFamily: 'var(--font-display)',
              lineHeight: 1,
            }}
          />
          <SignedOut>
            <SignUpButton mode="redirect">
              <button style={{
                background: 'var(--accent)', color: '#000', border: 'none',
                padding: '10px 20px', borderRadius: '10px',
                fontSize: '14px', fontWeight: 700, cursor: 'pointer',
                whiteSpace: 'nowrap', fontFamily: 'inherit',
              }}>
                Build it
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <button onClick={goToBuilder} style={{
              background: 'var(--accent)', color: '#000', border: 'none',
              padding: '10px 20px', borderRadius: '10px',
              fontSize: '14px', fontWeight: 700, cursor: 'pointer',
              whiteSpace: 'nowrap', fontFamily: 'inherit',
            }}>
              Build it
            </button>
          </SignedIn>
        </div>

        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center', animation: 'fadeUp 0.6s ease 0.3s both' }}>
          <SignedOut>
            <SignUpButton mode="redirect">
              <button style={{
                background: 'var(--accent)', color: '#000', border: 'none',
                padding: '14px 32px', borderRadius: '100px', fontSize: '16px',
                fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                transition: 'opacity 0.2s',
              }}
                onMouseEnter={(e) => (e.target.style.opacity = '0.88')}
                onMouseLeave={(e) => (e.target.style.opacity = '1')}>
                Start building — it&apos;s free
              </button>
            </SignUpButton>
            <SignInButton mode="redirect">
              <button style={{
                background: 'transparent', color: 'var(--text-2)',
                border: '1px solid var(--border-2)', padding: '14px 32px',
                borderRadius: '100px', fontSize: '16px', fontWeight: 500,
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
              }}
                onMouseEnter={(e) => { e.target.style.color = '#f0f0f0'; e.target.style.borderColor = '#555'; }}
                onMouseLeave={(e) => { e.target.style.color = 'var(--text-2)'; e.target.style.borderColor = 'var(--border-2)'; }}>
                Sign in
              </button>
            </SignInButton>
          </SignedOut>
          <SignedIn>
            <a href="/builder" style={{
              background: 'var(--accent)', color: '#000', padding: '14px 32px',
              borderRadius: '100px', fontSize: '16px', fontWeight: 700,
              textDecoration: 'none', display: 'inline-block',
            }}>
              Open Builder
            </a>
          </SignedIn>
        </div>

        <p style={{ marginTop: '24px', color: 'var(--muted)', fontSize: '13px', animation: 'fadeUp 0.6s ease 0.4s both' }}>
          No credit card required — free to start
        </p>
      </section>

      {/* Demo strip */}
      <section style={{
        padding: '20px 24px 100px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
      }}>
        <div style={{
          width: '100%', maxWidth: '1020px',
          background: 'var(--surface-1)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
          boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
        }}>
          {/* Browser chrome */}
          <div style={{
            padding: '12px 16px', background: 'var(--surface-2)',
            borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
              <div key={c} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />
            ))}
            <div style={{
              flex: 1, background: 'var(--border)', borderRadius: '6px', height: '24px',
              marginLeft: '8px', display: 'flex', alignItems: 'center',
              padding: '0 10px', fontSize: '11px', color: 'var(--text-2)',
            }}>
              webbuilder.app/preview/abc123
            </div>
          </div>
          {/* Split: prompt + preview */}
          <div style={{ display: 'flex', height: '420px' }}>
            <div style={{
              width: '340px', flexShrink: 0, borderRight: '1px solid var(--border)',
              padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px',
            }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.08em' }}>
                YOUR DESCRIPTION
              </div>
              <div style={{
                flex: 1, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)',
                padding: '14px', fontSize: '14px', color: 'var(--text-2)', lineHeight: 1.7,
                border: '1px solid var(--border-2)',
              }}>
                A SaaS landing page for an analytics tool called &ldquo;AnalyticsPro&rdquo; with a dark theme, gradient headline, feature highlights, and a prominent CTA button.
              </div>
              <div style={{
                background: 'var(--accent)', color: '#000', borderRadius: 'var(--radius-md)',
                padding: '12px', fontWeight: 700, fontSize: '14px', textAlign: 'center', cursor: 'pointer',
              }}>
                Build page
              </div>
            </div>
            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              <iframe
                srcDoc={DEMO_HTML}
                title="Preview"
                sandbox=""
                style={{
                  position: 'absolute', top: 0, left: 0,
                  width: '118%', height: '118%',
                  border: 'none',
                  transform: 'scale(0.848)',
                  transformOrigin: 'top left',
                }}
              />
            </div>
          </div>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '13px' }}>
          Output generated in under 4 seconds
        </p>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <p style={{
            display: 'inline-block', background: 'var(--accent-muted)',
            color: 'var(--accent)', fontSize: '12px', fontWeight: 600,
            padding: '5px 14px', borderRadius: '100px', marginBottom: '16px', letterSpacing: '0.08em',
          }}>
            FEATURES
          </p>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '14px' }}>
            Everything you need to ship
          </h2>
          <p style={{ color: 'var(--text-2)', fontSize: '17px', maxWidth: '440px', margin: '0 auto', lineHeight: 1.7 }}>
            WebBuilder handles the code so you can focus on what to build.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{
              background: 'var(--surface-1)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '28px',
              transition: 'border-color 0.2s, transform 0.2s', cursor: 'default',
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(232,255,77,0.25)';
                e.currentTarget.style.transform = 'translateY(-4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
              <div style={{
                width: 36, height: 36, borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-muted)', border: '1px solid rgba(232,255,77,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: '16px',
              }}>
                <span style={{ color: 'var(--accent)', fontSize: '14px', fontWeight: 800 }}>0{i + 1}</span>
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '10px', letterSpacing: '-0.3px' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" style={{
        padding: '80px 24px',
        background: 'var(--surface-1)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <p style={{
            display: 'inline-block', background: 'var(--accent-muted)',
            color: 'var(--accent)', fontSize: '12px', fontWeight: 600,
            padding: '5px 14px', borderRadius: '100px', marginBottom: '16px', letterSpacing: '0.08em',
          }}>
            HOW IT WORKS
          </p>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 800, letterSpacing: '-1px', marginBottom: '64px' }}>
            From idea to webpage in 3 steps
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '48px' }}>
            {STEPS.map((s, i) => (
              <div key={i}>
                <div style={{
                  fontFamily: 'var(--font-mono)', fontSize: '44px', fontWeight: 300,
                  color: 'rgba(232,255,77,0.18)', marginBottom: '20px', lineHeight: 1,
                }}>
                  {s.n}
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '10px', letterSpacing: '-0.3px' }}>{s.title}</h3>
                <p style={{ color: 'var(--text-2)', fontSize: '14px', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '120px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '500px', height: '300px',
          background: 'radial-gradient(ellipse, rgba(232,255,77,0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <h2 style={{
          fontSize: 'clamp(32px, 5vw, 64px)', fontWeight: 800,
          letterSpacing: '-1.5px', marginBottom: '20px',
        }}>
          Start building today.
          <br />
          <span style={{
            background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            No cost to get started.
          </span>
        </h2>
        <p style={{
          color: 'var(--text-2)', fontSize: '18px', maxWidth: '400px',
          margin: '0 auto 48px', lineHeight: 1.7,
        }}>
          No credit card. No setup. Just describe your page and it gets built.
        </p>

        <SignedOut>
          <SignUpButton mode="redirect">
            <button style={{
              background: 'var(--accent)', color: '#000', border: 'none',
              padding: '18px 48px', borderRadius: '100px', fontSize: '18px',
              fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
              animation: 'glow 3s infinite', transition: 'opacity 0.2s',
            }}
              onMouseEnter={(e) => (e.target.style.opacity = '0.88')}
              onMouseLeave={(e) => (e.target.style.opacity = '1')}>
              Create your first page
            </button>
          </SignUpButton>
        </SignedOut>
        <SignedIn>
          <a href="/builder" style={{
            display: 'inline-block', background: 'var(--accent)', color: '#000',
            padding: '18px 48px', borderRadius: '100px', fontSize: '18px',
            fontWeight: 800, textDecoration: 'none', animation: 'glow 3s infinite',
          }}>
            Open Builder
          </a>
        </SignedIn>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '32px 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#e8ff4d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontWeight: 700, fontSize: '14px' }}>WebBuilder</span>
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '13px' }}>
          &copy; {new Date().getFullYear()} WebBuilder. All rights reserved.
        </p>
        <div style={{ display: 'flex', gap: '24px' }}>
          {['Privacy', 'Terms', 'Contact'].map((l) => (
            <a key={l} href="#" style={{ color: 'var(--muted)', fontSize: '13px', textDecoration: 'none' }}>{l}</a>
          ))}
        </div>
      </footer>
    </div>
  );
}
