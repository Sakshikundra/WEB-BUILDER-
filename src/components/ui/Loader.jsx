export function Loader({ message = 'Loading...' }) {
  return (
    <div style={{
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