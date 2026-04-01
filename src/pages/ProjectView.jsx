import { useState, useEffect } from 'react'
import { getTasks, createTask, updateTask, deleteTask, addComment } from '../lib/db'
import TaskCard from '../components/TaskCard'
import NewTaskModal from '../components/NewTaskModal'

const FILTERS = ['all', 'todo', 'in-progress', 'done']
const FILTER_LABELS = { all: 'All', todo: 'To do', 'in-progress': 'In progress', done: 'Done' }

export default function ProjectView({ project }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('created')
  const [showNew, setShowNew] = useState(false)

  useEffect(() => {
    load()
  }, [project.id])

  async function load() {
    setLoading(true)
    const t = await getTasks(project.id)
    setTasks(t)
    setLoading(false)
  }

  async function handleCreate(data) {
    await createTask(project.id, data)
    await load()
  }

  async function handleUpdate(taskId, data) {
    await updateTask(project.id, taskId, data)
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...data } : t))
  }

  async function handleDelete(taskId) {
    await deleteTask(project.id, taskId)
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }

  async function handleComment(taskId, comment) {
    await addComment(project.id, taskId, comment)
    await load()
  }

  const filtered = tasks
    .filter(t => filter === 'all' || t.status === filter)
    .sort((a, b) => {
      if (sort === 'priority') {
        const order = { high: 0, medium: 1, low: 2 }
        return (order[a.priority] ?? 1) - (order[b.priority] ?? 1)
      }
      if (sort === 'due') {
        if (!a.dueDate && !b.dueDate) return 0
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      }
      return 0
    })

  const counts = {
    all: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length
  }

  const donePercent = tasks.length ? Math.round((counts.done / tasks.length) * 100) : 0

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{
        padding: '20px 24px 16px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-surface)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: project.color || 'var(--gold)', display: 'inline-block' }} />
            <h1 style={{ fontSize: 18, fontWeight: 600 }}>{project.name}</h1>
          </div>
          <button className="btn btn-primary" onClick={() => setShowNew(true)} style={{ gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 2v10M2 7h10" />
            </svg>
            New task
          </button>
        </div>

        {/* Progress bar */}
        {tasks.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginBottom: 5 }}>
              <span>{counts.done} of {tasks.length} complete</span>
              <span>{donePercent}%</span>
            </div>
            <div style={{ height: 3, borderRadius: 2, background: 'var(--bg-hover)' }}>
              <div style={{ height: '100%', borderRadius: 2, background: 'var(--green)', width: `${donePercent}%`, transition: 'width 0.3s' }} />
            </div>
          </div>
        )}

        {/* Filters + sort */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="btn btn-sm"
                style={{
                  background: filter === f ? 'var(--bg-hover)' : 'transparent',
                  borderColor: filter === f ? 'var(--border-strong)' : 'transparent',
                  color: filter === f ? 'var(--text-primary)' : 'var(--text-muted)'
                }}>
                {FILTER_LABELS[f]}
                {counts[f] > 0 && <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 3 }}>{counts[f]}</span>}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sort:</span>
            <select value={sort} onChange={e => setSort(e.target.value)}
              style={{ width: 'auto', padding: '4px 8px', fontSize: 12 }}>
              <option value="created">Created</option>
              <option value="priority">Priority</option>
              <option value="due">Due date</option>
            </select>
          </div>
        </div>
      </div>

      {/* Task list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
        {loading ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', marginTop: 40 }}>
            Loading tasks…
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: 60 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{ margin: '0 auto', display: 'block' }}>
                <rect x="8" y="10" width="24" height="22" rx="3" stroke="var(--text-muted)" strokeWidth="1.5" />
                <path d="M14 18h12M14 23h8" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {filter === 'all' ? 'No tasks yet — create the first one' : `No ${FILTER_LABELS[filter].toLowerCase()} tasks`}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                projectMembers={project.members}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                onAddComment={handleComment}
              />
            ))}
          </div>
        )}
      </div>

      {showNew && (
        <NewTaskModal
          projectMembers={project.members}
          onClose={() => setShowNew(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  )
}
