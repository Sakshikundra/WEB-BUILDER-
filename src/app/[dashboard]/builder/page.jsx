'use client';

import { useGenerator } from '@/features/generator/hooks/useGenerator';
import { Button } from '@/components/ui/Button';
import { Loader } from '@/components/ui/Loader';

export default function BuilderPage() {
  const { prompt, setPrompt, html, isLoading, error, generate, reset } = useGenerator();

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      generate();
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: '100%',
      background: 'var(--bg)',
      fontFamily: 'var(--font-display)',
      overflow: 'hidden',
    }}>
      {/* ─── Left Panel ─── */}
      <div style={{
        width: 'var(--sidebar-width)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 20px',
        gap: '20px',
        background: 'var(--surface-1)',
        flexShrink: 0,
        overflowY: 'auto',
      }}>
        <div>
          <h2 style={{
            fontSize: '22px',
            fontWeight: 800,
            color: 'var(--text-1)',
            letterSpacing: '-0.5px',
            marginBottom: '6px',
          }}>
            Describe your website
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6 }}>
            Tell Claude what to build — a landing page, portfolio, dashboard, or anything you can imagine.
          </p>
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. A modern SaaS landing page for a project management tool with dark theme, hero section, pricing table, and testimonials..."
          rows={10}
          style={{
            width: '100%',
            background: 'var(--surface-2)',
            border: '1px solid var(--border-2)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            color: 'var(--text-1)',
            fontSize: '14px',
            fontFamily: 'var(--font-display)',
            lineHeight: 1.7,
            resize: 'vertical',
            outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--accent)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--border-2)')}
        />

        <div style={{ display: 'flex', gap: '10px' }}>
          <Button
            onClick={generate}
            disabled={!prompt.trim() || isLoading}
            loading={isLoading}
            style={{ flex: 1, background: 'var(--accent)', color: '#000', fontFamily: 'var(--font-display)' }}
          >
            {isLoading ? 'Generating…' : '✦ Generate'}
          </Button>
          {(html || error) && (
            <Button variant="ghost" onClick={reset} style={{ fontFamily: 'var(--font-display)' }}>
              Reset
            </Button>
          )}
        </div>

        <p style={{ fontSize: '12px', color: 'var(--muted)' }}>
          Tip: Press <kbd style={{ background: 'var(--border-2)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px' }}>Ctrl+Enter</kbd> to generate
        </p>

        {error && (
          <div style={{
            background: 'rgba(255,77,109,0.12)',
            border: '1px solid rgba(255,77,109,0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            color: '#ff4d6d',
            fontSize: '13px',
            lineHeight: 1.6,
            animation: 'fadeUp 0.3s ease',
          }}>
            ⚠ {error}
          </div>
        )}
      </div>

      {/* ─── Right Preview Panel ─── */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: 'var(--bg)',
      }}>
        {!html && !isLoading && (
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            color: 'var(--muted)',
            animation: 'fadeUp 0.5s ease',
          }}>
            <div style={{ fontSize: '48px' }}>✦</div>
            <div style={{ fontWeight: 700, fontSize: '18px', color: 'var(--text-2)' }}>
              Your preview will appear here
            </div>
            <div style={{ fontSize: '14px', maxWidth: '300px', textAlign: 'center', lineHeight: 1.7 }}>
              Describe a website on the left and click Generate to see it come to life instantly.
            </div>
          </div>
        )}

        {isLoading && !html && (
          <div style={{ flex: 1 }}>
            <Loader message="Claude is crafting your website" />
          </div>
        )}

        {html && (
          <iframe
            srcDoc={html}
            title="Generated Website Preview"
            sandbox="allow-scripts"
            style={{
              flex: 1,
              width: '100%',
              height: '100%',
              border: 'none',
              background: '#fff',
              animation: 'fadeUp 0.4s ease',
            }}
          />
        )}
      </div>
    </div>
  );
}