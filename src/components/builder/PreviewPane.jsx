export function PreviewPane({ html, isLoading, message = 'Claude is crafting your website' }) {
  if (isLoading && !html) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        height: '100%',
        animation: 'fadeUp 0.4s ease',
      }}>
        <div style={{
          width: 40,
          height: 40,
          border: '3px solid var(--border)',
          borderTopColor: 'var(--accent)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '15px',
          color: 'var(--text-2)',
          fontWeight: 600,
        }}>
          {message}
          <span style={{ animation: 'blink 1s infinite', display: 'inline-block' }}>_</span>
        </div>
      </div>
    );
  }

  if (!html) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        height: '100%',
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
    );
  }

  return (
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
  );
}
