export function Sidebar({ items = [], activeItem, onSelect }) {
  return (
    <aside style={{
      width: '220px',
      height: '100%',
      background: 'var(--surface-1, #0f0f1a)',
      borderRight: '1px solid var(--border, #1e2030)',
      display: 'flex',
      flexDirection: 'column',
      padding: '12px 8px',
      gap: '4px',
      flexShrink: 0,
    }}>
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect?.(item)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 12px',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            background: activeItem === item.id ? 'var(--accent-muted, rgba(99,102,241,0.15))' : 'transparent',
            color: activeItem === item.id ? 'var(--accent, #6366f1)' : 'var(--text-2, #94a3b8)',
            fontWeight: activeItem === item.id ? 600 : 400,
            fontSize: '14px',
            textAlign: 'left',
            width: '100%',
            transition: 'all 0.2s ease',
          }}
        >
          {item.icon && <span>{item.icon}</span>}
          {item.label}
        </button>
      ))}
    </aside>
  );
}
