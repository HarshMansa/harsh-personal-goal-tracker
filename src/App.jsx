import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './lib/auth'
import { getProjects } from './lib/db'
import Sidebar from './components/Sidebar'
import ProjectView from './pages/ProjectView'
import LoginScreen from './pages/LoginScreen'
import AdminPanel from './pages/AdminPanel'

function AppInner() {
  const { hasAccess, isAdmin } = useAuth()
  const [projects, setProjects] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [showAdmin, setShowAdmin] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => { loadProjects() }, [])

  async function loadProjects() {
    const p = await getProjects()
    setProjects(p)
    setLoaded(true)
  }

  const accessible = projects.filter(p => hasAccess(p.id))
  const hasAnyAccess = isAdmin || accessible.length > 0

  // Auto-select first accessible project
  useEffect(() => {
    if (!activeId && accessible.length > 0) setActiveId(accessible[0].id)
  }, [accessible.length, activeId])

  if (!loaded) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Loading…</div>
      </div>
    )
  }

  if (!hasAnyAccess) {
    return <LoginScreen projects={projects} onSuccess={() => loadProjects()} />
  }

  const activeProject = projects.find(p => p.id === activeId)

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        projects={projects}
        activeId={activeId}
        onSelect={id => setActiveId(id)}
        onAdmin={() => setShowAdmin(true)}
      />

      <main style={{ flex: 1, overflow: 'hidden' }}>
        {activeProject ? (
          <ProjectView project={activeProject} key={activeProject.id} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontSize: 14 }}>
            Select a project from the sidebar
          </div>
        )}
      </main>

      {showAdmin && (
        <AdminPanel
          projects={projects}
          onClose={() => setShowAdmin(false)}
          onRefresh={async () => {
            await loadProjects()
          }}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  )
}
