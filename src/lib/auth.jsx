import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const ADMIN_PASSWORD = 'mansa-admin-2024' // Change this!
const STORAGE_KEY = 'mgt_access'

export function AuthProvider({ children }) {
  const [access, setAccess] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {} }
    catch { return {} }
  })

  function login(projectId, password, projectPassword) {
    if (password === ADMIN_PASSWORD) {
      const next = { ...access, admin: true, [projectId]: true }
      setAccess(next)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return 'admin'
    }
    if (password === projectPassword) {
      const next = { ...access, [projectId]: true }
      setAccess(next)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return 'project'
    }
    return false
  }

  function loginAdmin(password) {
    if (password === ADMIN_PASSWORD) {
      const next = { ...access, admin: true }
      setAccess(next)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return true
    }
    return false
  }

  function logout() {
    setAccess({})
    localStorage.removeItem(STORAGE_KEY)
  }

  function hasAccess(projectId) {
    return access.admin || access[projectId] === true
  }

  const isAdmin = !!access.admin

  return (
    <AuthContext.Provider value={{ access, login, loginAdmin, logout, hasAccess, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
