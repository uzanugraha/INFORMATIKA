import React, { useEffect, useState } from 'react'
import Dashboard from './pages/Dashboard'
import Attendance from './pages/Attendance'
import Grades from './pages/Grades'
import Assessment from './pages/Assessment'
import Admin from './pages/Admin'
import Navbar from './components/Navbar'

export default function App(){
  const [page, setPage] = useState('dashboard')
  const [token, setToken] = useState(localStorage.getItem('token') || '')

  useEffect(()=>{
    if(!token){
      // auto-login demo admin
      fetch('http://localhost:4000/api/login',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ username:'admin', password:'admin123' })
      }).then(r=>r.json()).then(d=>{
        setToken(d.token)
        localStorage.setItem('token', d.token)
      })
    }
  },[])

  const common = { token }

  return (
    <div style={{ fontFamily:'Inter, system-ui, Arial', minHeight:'100vh', background:'#f6f7fb' }}>
      <Navbar onNavigate={setPage} />
      <div style={{ maxWidth:1200, margin:'16px auto', padding:'0 16px' }}>
        {page==='dashboard' && <Dashboard {...common} />}
        {page==='attendance' && <Attendance {...common} />}
        {page==='grades' && <Grades {...common} />}
        {page==='assessment' && <Assessment {...common} />}
        {page==='admin' && <Admin {...common} />}
      </div>
    </div>
  )
}
