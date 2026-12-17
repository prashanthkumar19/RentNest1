import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import 'antd/dist/reset.css'
import './index.css'
import App from './App.jsx'

const rolePath = (role) => ['tenant', 'owner', 'admin'].includes(role) ? `/${role}` : '/login'

function RoleProtectedRoute({ role }) {
  const token = localStorage.getItem('token')
  let savedUser = null
  try { savedUser = JSON.parse(localStorage.getItem('rentnest_user') || 'null') } catch { savedUser = null }
  if (!token || !savedUser) return <Navigate to="/login" replace />
  if (savedUser.role !== role) return <Navigate to={rolePath(savedUser.role)} replace />
  return <App />
}

function EntryRedirect() {
  const token = localStorage.getItem('token')
  let savedUser = null
  try { savedUser = JSON.parse(localStorage.getItem('rentnest_user') || 'null') } catch { savedUser = null }
  return <Navigate to={token && savedUser ? rolePath(savedUser.role) : '/login'} replace />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<EntryRedirect />} />
        <Route path="/login" element={<App />} />
        <Route path="/tenant/*" element={<RoleProtectedRoute role="tenant" />} />
        <Route path="/owner/*" element={<RoleProtectedRoute role="owner" />} />
        <Route path="/admin/*" element={<RoleProtectedRoute role="admin" />} />
        <Route path="*" element={<EntryRedirect />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
