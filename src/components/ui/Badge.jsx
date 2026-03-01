export function Badge({ children, variant = 'default', style = {} }) {
  const variants = {
    default: { background: 'var(--border-2, #2a2a3a)', color: 'var(--text-2, #94a3b8)' },
    success: { background: 'rgba(34,197,94,0.15)', color: '#22c55e' },
    warning: { background: 'rgba(234,179,8,0.15)', color: '#eab308' },
    error:   { background: 'rgba(239,68,68,0.15)',  color: '#ef4444' },
    accent:  { background: 'var(--accent-muted, rgba(232,255,77,0.12))', color: 'var(--accent, #e8ff4d)' },
  };

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '2px 8px',
      borderRadius: '100px',
      fontSize: '11px',
      fontWeight: 600,
      letterSpacing: '0.02em',
      ...variants[variant],
      ...style,
    }}>
      {children}
    </span>
  );
}
