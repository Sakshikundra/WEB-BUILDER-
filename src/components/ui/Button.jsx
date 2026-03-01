export function Button({ children, onClick, disabled, variant = 'primary', loading = false, style = {} }) {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '10px 20px',
    borderRadius: '8px',
    fontWeight: 600,
    fontSize: '14px',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    border: 'none',
    transition: 'all 0.2s ease',
    opacity: disabled || loading ? 0.6 : 1,
    ...style,
  };

  const variants = {
    primary: {
      background: 'var(--accent, #6366f1)',
      color: '#fff',
    },
    secondary: {
      background: 'var(--surface-2, #1e1e2e)',
      color: 'var(--text-1, #e2e8f0)',
      border: '1px solid var(--border, #334155)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-2, #94a3b8)',
      border: '1px solid var(--border, #334155)',
    },
  };

  return (
    <button
      onClick={!disabled && !loading ? onClick : undefined}
      disabled={disabled || loading}
      style={{ ...base, ...variants[variant] }}
    >
      {loading ? (
        <span style={{
          width: 14, height: 14,
          border: '2px solid rgba(255,255,255,0.3)',
          borderTopColor: '#fff',
          borderRadius: '50%',
          display: 'inline-block',
          animation: 'spin 0.7s linear infinite',
        }} />
      ) : null}
      {children}
    </button>
  );
}
