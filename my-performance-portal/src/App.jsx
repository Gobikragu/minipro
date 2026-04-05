import { useState, useEffect } from 'react'
import LoginPage from './Loginpage'
import AdminDashboard from './Admindashboard'
import EmployeeDashboard from './Employeedashboard'
import { getUser, authAPI } from './api'

function App() {
  const [currentPage, setCurrentPage] = useState('login')
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // On mount, check if user is already logged in
  useEffect(() => {
    const savedUser = getUser()
    const token = localStorage.getItem('performos_token')
    if (savedUser && token) {
      setCurrentUser(savedUser)
      setCurrentPage(savedUser.role === 'admin' ? 'admin' : 'employee')
    }
    setLoading(false)
  }, [])

  const handleLogin = (role, user) => {
    setCurrentUser(user)
    setCurrentPage(role === 'admin' ? 'admin' : 'employee')
  }

  const handleLogout = () => {
    authAPI.logout()
    setCurrentUser(null)
    setCurrentPage('login')
  }

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#060e1a' }}>
        <div style={{ width: '32px', height: '32px', border: '3px solid rgba(79,209,197,0.2)', borderTopColor: '#4fd1c5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  if (currentPage === 'admin')    return <AdminDashboard onLogout={handleLogout} currentUser={currentUser} />
  if (currentPage === 'employee') return <EmployeeDashboard onLogout={handleLogout} currentUser={currentUser} />
  return <LoginPage onLogin={handleLogin} />
}

export default App