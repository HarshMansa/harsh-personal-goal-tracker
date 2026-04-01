import { useAuth } from '../lib/auth'

const PROJECT_COLORS = ['#C9A84C', '#5b9cf6', '#4caf82', '#e05a5a', '#9b7ff4', '#f0a742', '#5bc4cf', '#e07a5f']

export default function Sidebar({ projects, activeId, onSelect, onAdmin }) {
  const { isAdmin, logout, hasAccess } = useAuth()
  const visible = projects.filter(p => hasAccess(p.id))

  return (
    <aside style={{
      width: 220, flexShrink: 0,
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      height: '100vh', position: 'sticky', top: 0
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 6,
            background: 'var(--gold-dim)', border: '1px solid var(--gold-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L1 5v8h4V9h4v4h4V5L7 1z" fill="var(--gold)" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Harsh</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Personal Goal Tracker</div>
          </div>
        </div>
      </div>

      {/* Projects list */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', padding: '0 10px 8px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Projects
        </div>
        {visible.length === 0 && (
          <div style={{ padding: '8px 10px', fontSize: 12, color: 'var(--text-muted)' }}>
            No projects yet
          </div>
        )}
        {visible.map(p => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px', borderRadius: 6, border: 'none',
              background: activeId === p.id ? 'var(--bg-hover)' : 'transparent',
              color: activeId === p.id ? 'var(--text-primary)' : 'var(--text-secondary)',
              transition: 'all 0.12s', cursor: 'pointer', textAlign: 'left'
            }}
          >
            <span style={{
              width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
              background: p.color || 'var(--gold)'
            }} />
            <span style={{ fontSize: 13, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {p.name}
            </span>
          </button>
        ))}
      </nav>

      {/* Bottom actions */}
      <div style={{ padding: 8, borderTop: '1px solid var(--border)' }}>
        {isAdmin && (
          <button onClick={onAdmin} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', gap: 8, marginBottom: 4, fontSize: 13 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="7" cy="5" r="2.5" /><path d="M2 12c0-2.76 2.24-5 5-5s5 2.24 5 5" />
            </svg>
            Admin panel
          </button>
        )}
        <button onClick={logout} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 2H2v10h3M9 9l3-3-3-3M12 7H5" />
          </svg>
          Sign out
        </button>
      </div>
    </aside>
  )
}
