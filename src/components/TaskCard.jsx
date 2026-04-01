import { useState } from 'react'
import { format, isPast, parseISO } from 'date-fns'

const STATUS_LABELS = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' }
const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' }

export default function TaskCard({ task, projectMembers, onUpdate, onDelete, onAddComment }) {
  const [expanded, setExpanded] = useState(false)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const isOverdue = task.due_date || task.dueDate && task.status !== 'done' && isPast(parseISO(task.due_date || task.dueDate))

  async function handleStatusChange(e) {
    await onUpdate(task.id, { status: e.target.value })
  }

  async function handleComment(e) {
    e.preventDefault()
    if (!comment.trim()) return
    setSubmitting(true)
    await onAddComment(task.id, { author: 'Team', text: comment.trim() })
    setComment('')
    setSubmitting(false)
  }

  return (
    <div style={{
      background: 'var(--bg-surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '14px 16px',
      transition: 'border-color 0.15s'
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-strong)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        {/* Status checkbox area */}
        <button
          onClick={() => onUpdate(task.id, { status: task.status === 'done' ? 'todo' : 'done' })}
          style={{
            width: 18, height: 18, borderRadius: 4, flexShrink: 0, marginTop: 1,
            border: `1.5px solid ${task.status === 'done' ? 'var(--green)' : 'var(--border-strong)'}`,
            background: task.status === 'done' ? 'var(--green-dim)' : 'transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'all 0.12s'
          }}
        >
          {task.status === 'done' && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="var(--green)" strokeWidth="1.8">
              <path d="M1.5 5l2.5 2.5 4.5-4.5" />
            </svg>
          )}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 14, fontWeight: 500,
            color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)',
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
            marginBottom: 6
          }}>
            {task.title}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span className={`badge badge-${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
            <span className={`badge badge-${task.status === 'in-progress' ? 'in-progress' : task.status}`}>
              {STATUS_LABELS[task.status]}
            </span>
            {task.assignee && (
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="6" cy="4" r="2" /><path d="M1 11c0-2.76 2.24-5 5-5s5 2.24 5 5" />
                </svg>
                {task.assignee}
              </span>
            )}
            {task.due_date || task.dueDate && (
              <span style={{ fontSize: 12, color: isOverdue ? 'var(--red)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="1" y="2" width="10" height="9" rx="1.5" /><path d="M4 1v2M8 1v2M1 5h10" />
                </svg>
                {format(parseISO(task.due_date || task.dueDate), 'dd MMM')}
                {isOverdue && ' · overdue'}
              </span>
            )}
            {task.comments?.length > 0 && (
              <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M1 2h10v7H7l-2 2-1-2H1V2z" />
                </svg>
                {task.comments.length}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-icon btn-ghost" style={{ fontSize: 12, color: 'var(--text-muted)' }}
            onClick={() => setExpanded(v => !v)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"
              style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
              <path d="M3 5l4 4 4-4" />
            </svg>
          </button>
          <button className="btn btn-icon btn-ghost btn-danger" style={{ fontSize: 12 }}
            onClick={() => onDelete(task.id)}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M2 4h10M5 4V2.5h4V4M5.5 7v4M8.5 7v4M3 4l1 8h6l1-8" />
            </svg>
          </button>
        </div>
      </div>

      {/* Expanded: status change + comments */}
      {expanded && (
        <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
          <div className="form-row" style={{ marginBottom: 12 }}>
            <div>
              <div className="form-label">Status</div>
              <select value={task.status} onChange={handleStatusChange}>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <div className="form-label">Priority</div>
              <select value={task.priority} onChange={e => onUpdate(task.id, { priority: e.target.value })}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {/* Comments */}
          <div className="form-label" style={{ marginBottom: 8 }}>Comments</div>
          {task.comments?.length > 0 ? (
            <div style={{ marginBottom: 10 }}>
              {task.comments.map(c => (
                <div key={c.id} style={{
                  padding: '8px 10px', borderRadius: 6, background: 'var(--bg-raised)',
                  marginBottom: 6, fontSize: 13
                }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
                    <span style={{ fontWeight: 500, color: 'var(--gold)', fontSize: 12 }}>{c.author}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-secondary)' }}>{c.text}</div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 10 }}>No comments yet</div>
          )}

          <form onSubmit={handleComment} style={{ display: 'flex', gap: 8 }}>
            <input value={comment} onChange={e => setComment(e.target.value)}
              placeholder="Add a comment…" style={{ flex: 1 }} />
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
