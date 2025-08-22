import React, { useEffect, useState } from 'react'
import api, { setAuth } from '../services/api'

export default function Dashboard({ token }){
  const [data, setData] = useState({ totalStudents:0, attendanceToday:[], byClass:[], gradeAvg:[], today:'' })
  useEffect(()=>{
    if(token){
      setAuth(token)
      api.get('/api/dashboard').then(r=> setData(r.data))
    }
  },[token])

  return (
    <div>
      <h2 style={{ fontSize:24, fontWeight:700, margin:'12px 0' }}>Dasbor</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16 }}>
        <Card title="Total Siswa" value={data.totalStudents} />
        <Card title="Kehadiran Total (hari ini)" value={data.attendanceToday.reduce((a,b)=>a+b.c,0)} />
        <Card title="Rata-rata Nilai Kls 7-9" value={data.gradeAvg.map(x=>x.avg_score?.toFixed(1)).filter(Boolean).join(' / ') || '-'} />
        <Card title="Tanggal" value={data.today} />
      </div>

      <div style={{ marginTop:24, display:'grid', gridTemplateColumns:'2fr 1fr', gap:16 }}>
        <div style={{ background:'white', padding:16, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
          <h3>Statistik Penilaian (Kelas 7, 8, 9)</h3>
          <ul>
            {data.gradeAvg.map(g=> (<li key={g.class_level}>Kelas {g.class_level}: {Number(g.avg_score||0).toFixed(2)}</li>))}
          </ul>
        </div>
        <div style={{ background:'white', padding:16, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
          <h3>Aksi Cepat</h3>
          <ul>
            <li>- Tambah Siswa</li>
            <li>- Input Absensi Hari Ini</li>
            <li>- Input Nilai</li>
            <li>- Download Rekap</li>
          </ul>
          <div style={{ marginTop:16 }}>
            <h4>Kalender (sederhana)</h4>
            <div>{new Date().toDateString()}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Card({ title, value }){
  return (
    <div style={{ background:'white', padding:16, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
      <div style={{ fontSize:12, color:'#6b7280' }}>{title}</div>
      <div style={{ fontSize:28, fontWeight:700 }}>{value}</div>
    </div>
  )
}
