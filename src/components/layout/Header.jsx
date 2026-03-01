export function Header() {
  return (
    <header style={{
      height: '56px',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      background: 'var(--surface-1, #0f0f1a)',
      borderBottom: '1px solid var(--border, #1e2030)',
      gap: '12px',
      flexShrink: 0,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span style={{
          fontWeight: 700,
          fontSize: '16px',
          color: 'var(--text-1, #e2e8f0)',
          fontFamily: 'var(--font-display, system-ui)',
          letterSpacing: '-0.3px',
        }}>
          WebBuilder AI
        </span>
      </div>
    </header>
  );
}
