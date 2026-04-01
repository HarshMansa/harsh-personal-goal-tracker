import { useState } from 'react'
import { useAuth } from '../lib/auth'

export default function LoginScreen({ projects, onSuccess }) {
  const { login, loginAdmin } = useAuth()
  const [mode, setMode] = useState('project') // 'project' | 'admin'
  const [selectedProject, setSelectedProject] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (mode === 'admin') {
      const ok = loginAdmin(password)
      if (ok) { onSuccess(); return }
      setError('Incorrect admin password')
      setLoading(false)
      return
    }

    if (!selectedProject) { setError('Select a project'); setLoading(false); return }
    const project = projects.find(p => p.id === selectedProject)
    if (!project) { setError('Project not found'); setLoading(false); return }

    const result = login(selectedProject, password, project.password)
    if (result) { onSuccess(); return }

    setError('Incorrect password')
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, background: 'var(--bg)'
    }}>
      <div style={{ width: '100%', maxWidth: 380 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'var(--gold-dim)', border: '1px solid var(--gold-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px'
          }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M11 2L2 8v14h6v-7h6v7h6V8L11 2z" fill="var(--gold)" />
            </svg>
          </div>
          <div style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Harsh Personal Goal Tracker</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Enter password to access a project</div>
        </div>

        {/* Mode toggle */}
        <div style={{
          display: 'flex', gap: 4, padding: 4,
          background: 'var(--bg-raised)', borderRadius: 8, marginBottom: 24
        }}>
          {['project', 'admin'].map(m => (
            <button key={m} onClick={() => { setMode(m); setError('') }}
              style={{
                flex: 1, padding: '7px 0', borderRadius: 6, border: 'none',
                background: mode === m ? 'var(--bg-hover)' : 'transparent',
                color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                fontSize: 13, fontWeight: mode === m ? 500 : 400,
                cursor: 'pointer', transition: 'all 0.15s'
              }}>
              {m === 'project' ? 'Project access' : 'Admin'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'project' && (
            <div className="form-group">
              <label className="form-label">Project</label>
              <select value={selectedProject} onChange={e => setSelectedProject(e.target.value)}>
                <option value="">Select project…</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">{mode === 'admin' ? 'Admin password' : 'Password'}</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              autoFocus
            />
          </div>

          {error && (
            <div style={{ fontSize: 13, color: 'var(--red)', marginBottom: 12, padding: '8px 12px', background: 'var(--red-dim)', borderRadius: 6 }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
            disabled={loading}>
            {loading ? 'Checking…' : 'Access →'}
          </button>
        </form>
      </div>
    </div>
  )
}
