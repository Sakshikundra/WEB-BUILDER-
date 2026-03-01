'use client';

import { useState, useEffect, useRef } from 'react';
import { useUser, UserButton } from '@clerk/nextjs';
import { useSearchParams } from 'next/navigation';
import { generateWebsite } from '../../src/features/generator/actions';
import { buildUserPrompt } from '../../src/features/generator/prompts';
import { useHistory } from '../../src/features/generator/hooks/useHistory';
import { MODELS, DEFAULT_MODEL, parseModel } from '../../src/lib/models';
import { Suspense } from 'react';

// ─── Download helpers ─────────────────────────────────────────────────────────
function downloadHTML(html, filename = 'webpage.html') {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function makeZIP(files) {
  // Minimal ZIP file builder — no external dependencies
  const enc = new TextEncoder();
  const entries = [];
  let offset = 0;

  for (const [name, content] of files) {
    const nameBytes = enc.encode(name);
    const dataBytes = enc.encode(content);
    const header = new Uint8Array([
      0x50, 0x4B, 0x03, 0x04,  // local file header signature
      0x14, 0x00,               // version needed
      0x00, 0x00,               // general purpose bit flag
      0x00, 0x00,               // compression method (stored)
      0x00, 0x00, 0x00, 0x00,  // last mod time/date
      0x00, 0x00, 0x00, 0x00,  // crc-32 (skip)
      ...int32(dataBytes.length),
      ...int32(dataBytes.length),
      ...int16(nameBytes.length),
      0x00, 0x00,               // extra field length
    ]);
    entries.push({ nameBytes, dataBytes, header, offset });
    offset += header.length + nameBytes.length + dataBytes.length;
  }

  // Central directory
  const cdEntries = [];
  for (const e of entries) {
    cdEntries.push(new Uint8Array([
      0x50, 0x4B, 0x01, 0x02,  // central dir signature
      0x14, 0x00, 0x14, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x00, 0x00,
      ...int32(e.dataBytes.length), ...int32(e.dataBytes.length),
      ...int16(e.nameBytes.length),
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      ...int32(e.offset),
    ], e.nameBytes));
  }

  const cdSize = cdEntries.reduce((s, x) => s + x.length, 0);
  const eocd = new Uint8Array([
    0x50, 0x4B, 0x05, 0x06, 0x00, 0x00, 0x00, 0x00,
    ...int16(entries.length), ...int16(entries.length),
    ...int32(cdSize), ...int32(offset), 0x00, 0x00,
  ]);

  const parts = [];
  for (const e of entries) parts.push(e.header, e.nameBytes, e.dataBytes);
  for (const cd of cdEntries) parts.push(cd);
  parts.push(eocd);

  const total = parts.reduce((s, p) => s + p.length, 0);
  const buf = new Uint8Array(total);
  let pos = 0;
  for (const p of parts) { buf.set(p, pos); pos += p.length; }
  return buf;
}
function int16(n) { return [n & 0xff, (n >> 8) & 0xff]; }
function int32(n) { return [n & 0xff, (n >> 8) & 0xff, (n >> 16) & 0xff, (n >> 24) & 0xff]; }

function downloadZIP(html) {
  const vercelJson = JSON.stringify({ version: 2, builds: [{ src: 'index.html', use: '@vercel/static' }] }, null, 2);
  const bytes = makeZIP([['index.html', html], ['vercel.json', vercelJson]]);
  const blob = new Blob([bytes], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'webpage.zip';
  a.click();
  URL.revokeObjectURL(url);
}

function deployVercel(html) {
  // Vercel deploy via URL with embedded template
  const encoded = encodeURIComponent(html);
  // For static HTML, we use the Vercel "Deploy" button flow
  window.open('https://vercel.com/new', '_blank');
}

// ─── Unique ID ────────────────────────────────────────────────────────────────
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ─── Main builder (inner, uses hooks that need Suspense) ──────────────────────
function BuilderInner() {
  const { user } = useUser();
  const searchParams = useSearchParams();
  const { items: historyItems, save: saveHistory, remove: removeHistory } = useHistory();

  const [prompt, setPrompt] = useState('');
  const [modifyPrompt, setModifyPrompt] = useState('');
  const [html, setHtml] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copyLabel, setCopyLabel] = useState('Copy HTML');
  const [tab, setTab] = useState('build');
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const promptRef = useRef(null);

  const getProviderModel = () => parseModel(selectedModel);

  // Pre-fill prompt from URL ?prompt=...
  useEffect(() => {
    const p = searchParams.get('prompt');
    if (p) {
      setPrompt(decodeURIComponent(p));
      setTimeout(() => promptRef.current?.focus(), 100);
    }
  }, [searchParams]);

  const runGeneration = async (msgArray, historyTitle) => {
    setIsLoading(true);
    setError('');
    setHtml('');
    const { provider, model } = getProviderModel();
    try {
      const result = await generateWebsite(msgArray, provider, model, setHtml);
      const id = activeId || uid();
      const entry = {
        id,
        title: historyTitle.slice(0, 60),
        prompt: msgArray[0]?.content || '',
        html: result,
        messages: msgArray,
        createdAt: new Date().toISOString(),
      };
      saveHistory(entry);
      setActiveId(id);
      setMessages(msgArray);
      return result;
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBuild = async () => {
    if (!prompt.trim() || isLoading) return;
    setActiveId(null);
    const userMsg = { role: 'user', content: buildUserPrompt(prompt) };
    await runGeneration([userMsg], prompt);
    setTab('modify');
  };

  const handleModify = async () => {
    if (!modifyPrompt.trim() || isLoading || !html) return;
    const modMsg = {
      role: 'user',
      content: `The current HTML is:
\`\`\`html
${html}
\`\`\`

Now modify it based on this instruction: ${modifyPrompt}

Return the complete updated HTML file only.`,
    };
    const updatedMessages = [...messages, { role: 'assistant', content: html }, modMsg];
    await runGeneration(updatedMessages, `Modified: ${modifyPrompt}`);
    setModifyPrompt('');
  };

  const loadHistoryItem = (item) => {
    setActiveId(item.id);
    setPrompt(item.prompt);
    setHtml(item.html);
    setMessages(item.messages || []);
    setError('');
    setTab('modify');
  };

  const handleReset = () => {
    setPrompt('');
    setModifyPrompt('');
    setHtml('');
    setMessages([]);
    setError('');
    setActiveId(null);
    setTab('build');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(html);
    setCopyLabel('Copied!');
    setTimeout(() => setCopyLabel('Copy HTML'), 2000);
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg)', fontFamily: 'var(--font-display)', overflow: 'hidden' }}>

      {/* ── Top Bar ── */}
      <header style={{
        height: '50px', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', borderBottom: '1px solid var(--border)', background: 'var(--surface-1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setSidebarOpen((v) => !v)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-2)', padding: '6px', borderRadius: '6px', display: 'flex', alignItems: 'center' }}
            title="Toggle sidebar"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <a href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#e8ff4d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{ fontWeight: 800, fontSize: '14px', color: '#f0f0f0', letterSpacing: '-0.3px' }}>
              Web<span style={{ color: 'var(--accent)' }}>Builder</span>
            </span>
          </a>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {html && (
            <>
              <button onClick={handleCopy} style={topBtn}>{copyLabel}</button>
              <button onClick={() => downloadHTML(html)} style={topBtn}>Download HTML</button>
              <button onClick={() => downloadZIP(html)} style={{ ...topBtn, background: 'rgba(232,255,77,0.1)', border: '1px solid rgba(232,255,77,0.2)', color: 'var(--accent)' }}>
                Download ZIP
              </button>
              <button
                onClick={() => window.open('https://vercel.com/new', '_blank')}
                style={{ ...topBtn, background: '#000', border: '1px solid #333', color: '#fff' }}
              >
                Deploy to Vercel
              </button>
            </>
          )}
          <button onClick={handleReset} style={{ ...topBtn, marginLeft: '4px' }}>New page</button>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      {/* ── Body ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── History Sidebar ── */}
        {sidebarOpen && (
          <div style={{
            width: '220px', flexShrink: 0,
            borderRight: '1px solid var(--border)',
            background: 'var(--surface-1)',
            display: 'flex', flexDirection: 'column',
            overflowY: 'auto',
          }}>
            <div style={{ padding: '12px 14px 8px', fontSize: '11px', fontWeight: 600, color: 'var(--text-2)', letterSpacing: '0.08em' }}>
              HISTORY
            </div>

            {historyItems.length === 0 ? (
              <div style={{ padding: '12px 14px', fontSize: '13px', color: 'var(--muted)', lineHeight: 1.6 }}>
                Your builds will appear here once you generate a page.
              </div>
            ) : (
              historyItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => loadHistoryItem(item)}
                  style={{
                    padding: '10px 14px',
                    cursor: 'pointer',
                    borderLeft: item.id === activeId ? '2px solid var(--accent)' : '2px solid transparent',
                    background: item.id === activeId ? 'rgba(232,255,77,0.04)' : 'transparent',
                    display: 'flex', flexDirection: 'column', gap: '3px',
                    transition: 'background 0.15s',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => { if (item.id !== activeId) e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
                  onMouseLeave={(e) => { if (item.id !== activeId) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{formatDate(item.createdAt)}</div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeHistory(item.id); if (activeId === item.id) handleReset(); }}
                    style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--muted)', cursor: 'pointer', opacity: 0, fontSize: '14px', padding: '2px 4px', lineHeight: 1 }}
                    onMouseEnter={(e) => (e.target.style.color = '#ff4d6d')}
                    onMouseLeave={(e) => (e.target.style.color = 'var(--muted)')}
                    className="delete-btn"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Left Prompt Panel ── */}
        <div style={{
          width: '340px', flexShrink: 0,
          borderRight: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column',
          background: 'var(--surface-1)',
          overflowY: 'auto',
        }}>
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', flexShrink: 0 }}>
            {[{ key: 'build', label: 'Build' }, { key: 'modify', label: 'Modify' }].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                disabled={key === 'modify' && !html}
                style={{
                  flex: 1, padding: '12px', border: 'none', background: 'transparent',
                  fontFamily: 'inherit', fontSize: '13px', fontWeight: 600, cursor: !html && key === 'modify' ? 'not-allowed' : 'pointer',
                  color: tab === key ? 'var(--accent)' : 'var(--text-2)',
                  borderBottom: tab === key ? '2px solid var(--accent)' : '2px solid transparent',
                  opacity: !html && key === 'modify' ? 0.4 : 1,
                  transition: 'all 0.15s',
                  marginBottom: '-1px',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
            {/* Model selector */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-2)', marginBottom: '8px', letterSpacing: '0.06em' }}>MODEL</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {MODELS.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => setSelectedModel(m.value)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '8px 12px', borderRadius: '8px', cursor: 'pointer',
                      fontFamily: 'inherit', fontSize: '13px', fontWeight: 500,
                      border: selectedModel === m.value ? '1px solid var(--accent)' : '1px solid var(--border-2)',
                      background: selectedModel === m.value ? 'rgba(232,255,77,0.06)' : 'var(--surface-2)',
                      color: selectedModel === m.value ? 'var(--text-1)' : 'var(--text-2)',
                      transition: 'all 0.15s', textAlign: 'left',
                    }}
                  >
                    <span>{m.label}</span>
                    <span style={{
                      fontSize: '10px', fontWeight: 700, letterSpacing: '0.05em',
                      padding: '2px 6px', borderRadius: '4px',
                      background: m.tag === 'Free' ? 'rgba(34,197,94,0.15)' : 'rgba(255,165,0,0.15)',
                      color: m.tag === 'Free' ? '#22c55e' : '#f97316',
                    }}>
                      {m.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {tab === 'build' ? (
              <>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-1)', marginBottom: '6px', letterSpacing: '-0.3px' }}>
                    Describe your page
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6 }}>
                    Write what you want — a landing page, portfolio, dashboard, or anything else.
                  </div>
                </div>

                <textarea
                  ref={promptRef}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleBuild(); }}
                  placeholder="A dark-themed SaaS landing page for a project management tool with a hero section, feature grid, pricing table with 3 plans, and a footer..."
                  rows={8}
                  style={textareaStyle}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border-2)')}
                />

                <button
                  onClick={handleBuild}
                  disabled={!prompt.trim() || isLoading}
                  style={{
                    ...primaryBtn,
                    opacity: !prompt.trim() || isLoading ? 0.5 : 1,
                    cursor: !prompt.trim() || isLoading ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isLoading ? 'Building…' : 'Build page'}
                </button>

                <p style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  Ctrl+Enter to build
                </p>
              </>
            ) : (
              <>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-1)', marginBottom: '6px', letterSpacing: '-0.3px' }}>
                    Modify this page
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6 }}>
                    Describe what you want to change — colors, layout, content, anything.
                  </div>
                </div>

                <div style={{
                  padding: '10px 12px', background: 'var(--surface-2)',
                  border: '1px solid var(--border-2)', borderRadius: 'var(--radius-sm)',
                  fontSize: '12px', color: 'var(--muted)', lineHeight: 1.6,
                }}>
                  <strong style={{ color: 'var(--text-2)' }}>Current page:</strong> {prompt.slice(0, 80)}{prompt.length > 80 ? '…' : ''}
                </div>

                <textarea
                  value={modifyPrompt}
                  onChange={(e) => setModifyPrompt(e.target.value)}
                  onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleModify(); }}
                  placeholder="Change the hero background to a dark navy blue. Make the CTA button green. Add a testimonials section below the features..."
                  rows={8}
                  style={textareaStyle}
                  onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
                  onBlur={(e) => (e.target.style.borderColor = 'var(--border-2)')}
                />

                <button
                  onClick={handleModify}
                  disabled={!modifyPrompt.trim() || isLoading}
                  style={{
                    ...primaryBtn,
                    opacity: !modifyPrompt.trim() || isLoading ? 0.5 : 1,
                    cursor: !modifyPrompt.trim() || isLoading ? 'not-allowed' : 'pointer',
                  }}
                >
                  {isLoading ? 'Applying changes…' : 'Apply changes'}
                </button>

                <button onClick={() => setTab('build')} style={ghostBtn}>
                  Start new page instead
                </button>

                <p style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  Ctrl+Enter to apply
                </p>
              </>
            )}

            {error && (
              <div style={{
                background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.25)',
                borderRadius: 'var(--radius-sm)', padding: '12px',
                color: '#ff4d6d', fontSize: '13px', lineHeight: 1.6,
              }}>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* ── Preview Panel ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)', position: 'relative' }}>
          {isLoading && !html && (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '16px',
            }}>
              <div style={{
                width: 36, height: 36, border: '3px solid var(--border)',
                borderTopColor: 'var(--accent)', borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }} />
              <div style={{ fontSize: '14px', color: 'var(--text-2)', fontWeight: 600 }}>
                Building your page
              </div>
            </div>
          )}

          {!html && !isLoading && (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: '12px',
              color: 'var(--muted)',
            }}>
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="var(--border-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--text-2)' }}>
                Preview will appear here
              </div>
              <div style={{ fontSize: '13px', maxWidth: '260px', textAlign: 'center', lineHeight: 1.7 }}>
                Describe your page on the left and click Build to see it.
              </div>
            </div>
          )}

          {html && (
            <iframe
              srcDoc={html}
              title="Preview"
              sandbox="allow-scripts"
              style={{ flex: 1, width: '100%', height: '100%', border: 'none', background: '#fff' }}
            />
          )}

          {isLoading && html && (
            <div style={{
              position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(8,8,8,0.85)', backdropFilter: 'blur(10px)',
              border: '1px solid var(--border)', borderRadius: '100px',
              padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px',
              fontSize: '13px', color: 'var(--text-2)',
            }}>
              <div style={{ width: 12, height: 12, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Applying changes…
            </div>
          )}
        </div>
      </div>

      <style>{`
        .delete-btn { opacity: 0 !important; }
        div:hover > .delete-btn { opacity: 1 !important; }
      `}</style>
    </div>
  );
}

// ─── Style constants ─────────────────────────────────────────────────────────
const topBtn = {
  background: 'transparent', border: '1px solid var(--border-2)',
  color: 'var(--text-2)', padding: '5px 12px', borderRadius: '7px',
  fontSize: '12px', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
  transition: 'all 0.15s',
};

const primaryBtn = {
  background: 'var(--accent)', color: '#000', border: 'none',
  padding: '12px', borderRadius: 'var(--radius-sm)',
  fontSize: '14px', fontWeight: 700, fontFamily: 'inherit',
  width: '100%', transition: 'opacity 0.15s',
};

const ghostBtn = {
  background: 'transparent', border: '1px solid var(--border-2)',
  color: 'var(--text-2)', padding: '10px', borderRadius: 'var(--radius-sm)',
  fontSize: '13px', fontWeight: 500, fontFamily: 'inherit', cursor: 'pointer',
  width: '100%', transition: 'all 0.15s',
};

const textareaStyle = {
  width: '100%', background: 'var(--surface-2)',
  border: '1px solid var(--border-2)', borderRadius: 'var(--radius-md)',
  padding: '12px 14px', color: 'var(--text-1)',
  fontSize: '14px', fontFamily: 'var(--font-display)', lineHeight: 1.7,
  resize: 'vertical', outline: 'none', transition: 'border-color 0.2s',
};

// ─── Exported page (Suspense for useSearchParams) ─────────────────────────────
export default function BuilderPage() {
  return (
    <Suspense>
      <BuilderInner />
    </Suspense>
  );
}
