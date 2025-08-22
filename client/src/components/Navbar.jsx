import React from 'react'
import dayjs from 'dayjs'

export default function Navbar({ onNavigate }){
  const now = dayjs().format('dddd, DD MMM YYYY • HH:mm')
  return (
    <div style={{ background:'#111827', color:'white', padding:'12px 16px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
      <div style={{ fontWeight:700 }}>
        INFORMATIKA SATAP 01 DENTE TELADAS
        <span style={{ fontWeight:400, marginLeft:12, fontSize:14, opacity:0.8 }}>({now} WIB)</span>
      </div>
      <div style={{ display:'flex', gap:12 }}>
        {['dashboard','attendance','grades','assessment','admin'].map(p=>(
          <button key={p} onClick={()=>onNavigate(p)} style={{ background:'#374151', color:'white', border:'none', padding:'8px 12px', borderRadius:8, cursor:'pointer' }}>
            {p.charAt(0).toUpperCase()+p.slice(1)}
          </button>
        ))}
      </div>
    </div>
  )
}
