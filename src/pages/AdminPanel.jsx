import { useState } from 'react'
import { createProject, updateProject, deleteProject } from '../lib/db'

const COLORS = ['#C9A84C', '#5b9cf6', '#4caf82', '#e05a5a', '#9b7ff4', '#f0a742', '#5bc4cf', '#e07a5f']

export default function AdminPanel({ projects, onClose, onRefresh }) {
  const [showNew, setShowNew] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState({ name: '', password: '', color: COLORS[0], members: '' })
  const [loading, setLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  function startEdit(p) {
    setEditId(p.id)
    setForm({ name: p.name, password: p.password, color: p.color || COLORS[0], members: (p.members || []).join(', ') })
    setShowNew(false)
  }

  function startNew() {
    setEditId(null)
    setForm({ name: '', password: '', color: COLORS[0], members: '' })
    setShowNew(true)
  }

  async function save() {
    if (!form.name.trim() || !form.password.trim()) return
    setLoading(true)
    const members = form.members.split(',').map(s => s.trim()).filter(Boolean)
    if (editId) {
      await updateProject(editId, { name: form.name, password: form.password, color: form.color, members })
    } else {
      await createProject({ name: form.name, password: form.password, color: form.color, members })
    }
    await onRefresh()
    setEditId(null)
    setShowNew(false)
    setLoading(false)
  }

  async function handleDelete(id) {
    setLoading(true)
    await deleteProject(id)
    await onRefresh()
    setConfirmDelete(null)
    setLoading(false)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-header">
          <span className="modal-title">Admin panel</span>
          <button className="btn btn-icon btn-ghost" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>

        {/* Projects list */}
        <div style={{ marginBottom: 16 }}>
          {projects.map(p => (
            <div key={p.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 8,
              border: '1px solid var(--border)', marginBottom: 8,
              background: editId === p.id ? 'var(--bg-hover)' : 'var(--bg-raised)'
            }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: p.color || 'var(--gold)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--mono)' }}>
                  pw: {p.password}
                  {p.members?.length > 0 && ` · ${p.members.join(', ')}`}
                </div>
              </div>
              <button className="btn btn-sm btn-ghost" onClick={() => startEdit(p)}>Edit</button>
              <button className="btn btn-sm btn-danger" onClick={() => setConfirmDelete(p)}>Delete</button>
            </div>
          ))}
          {projects.length === 0 && (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, padding: '8px 0' }}>No projects yet. Create one below.</div>
          )}
        </div>

        {/* Edit / New form */}
        {(showNew || editId) && (
          <div style={{ padding: 16, borderRadius: 8, border: '1px solid var(--gold-border)', background: 'var(--gold-dim)', marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 14, color: 'var(--gold)' }}>
              {editId ? 'Edit project' : 'New project'}
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Project name</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Astralane" />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input value={form.password} onChange={e => set('password', e.target.value)} placeholder="Access password" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Team members (comma separated)</label>
              <input value={form.members} onChange={e => set('members', e.target.value)} placeholder="Alice, Bob, Carol" />
            </div>
            <div className="form-group">
              <label className="form-label">Color</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {COLORS.map(c => (
                  <button key={c} onClick={() => set('color', c)} style={{
                    width: 24, height: 24, borderRadius: '50%', background: c,
                    border: form.color === c ? '2px solid white' : '2px solid transparent',
                    cursor: 'pointer', transition: 'border 0.12s'
                  }} />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={() => { setShowNew(false); setEditId(null) }}>Cancel</button>
              <button className="btn btn-primary" onClick={save} disabled={loading || !form.name.trim() || !form.password.trim()}>
                {loading ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        )}

        {!showNew && !editId && (
          <button className="btn" style={{ width: '100%', justifyContent: 'center', gap: 6 }} onClick={startNew}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M7 2v10M2 7h10" />
            </svg>
            New project
          </button>
        )}

        {/* Admin password info */}
        <div style={{ marginTop: 16, padding: '10px 12px', borderRadius: 8, background: 'var(--bg-raised)', border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Admin password (set in src/lib/auth.jsx)</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-secondary)' }}>mansa-admin-2024</div>
        </div>
      </div>

      {/* Confirm delete */}
      {confirmDelete && (
        <div className="modal-overlay" style={{ zIndex: 200 }}>
          <div className="modal" style={{ maxWidth: 360 }}>
            <div className="modal-header">
              <span className="modal-title">Delete project?</span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 4 }}>
              This will permanently delete <strong style={{ color: 'var(--text-primary)' }}>{confirmDelete.name}</strong> and all its tasks.
            </p>
            <div className="modal-footer">
              <button className="btn" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete.id)} disabled={loading}>
                {loading ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
