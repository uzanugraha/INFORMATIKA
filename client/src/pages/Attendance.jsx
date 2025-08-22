import React, { useEffect, useState } from 'react'
import api, { setAuth } from '../services/api'

const STATUSES = ['Hadir','Sakit','Izin','Alfa']

export default function Attendance({ token }){
  const [students, setStudents] = useState([])
  const [classLevel, setClassLevel] = useState(7)
  const [notes, setNotes] = useState({})
  const [status, setStatus] = useState({})
  const [date, setDate] = useState(new Date().toISOString().slice(0,10))

  useEffect(()=>{
    if(token){
      setAuth(token)
      api.get('/api/students', { params:{ class_level: classLevel } }).then(r=> setStudents(r.data))
    }
  },[token, classLevel])

  const submit = async ()=>{
    const records = students.map(s=>({ student_id:s.id, status: status[s.id] || 'Hadir', notes: notes[s.id] || '' }))
    await api.post('/api/attendance', { records, date })
    alert('Absensi tersimpan')
  }

  const downloadExcel = ()=>{
    window.open(`http://localhost:4000/api/export/attendance.xlsx?date=${date}`,'_blank')
  }

  return (
    <div>
      <h2 style={{ fontSize:24, fontWeight:700, margin:'12px 0' }}>Absensi</h2>
      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
        <label>Kelas:
          <select value={classLevel} onChange={e=>setClassLevel(Number(e.target.value))}>
            <option value={7}>7</option><option value={8}>8</option><option value={9}>9</option>
          </select>
        </label>
        <label>Tanggal: <input type="date" value={date} onChange={e=>setDate(e.target.value)} /></label>
        <button onClick={submit}>Simpan Absensi</button>
        <button onClick={downloadExcel}>Download Excel</button>
      </div>
      <table width="100%" style={{ marginTop:12, background:'white', borderRadius:12, overflow:'hidden' }}>
        <thead style={{ background:'#e5e7eb' }}>
          <tr><th>Nama</th><th>Status</th><th>Catatan</th></tr>
        </thead>
        <tbody>
          {students.map(s=>(
            <tr key={s.id}>
              <td style={{ padding:8 }}>{s.name}</td>
              <td>
                <select value={status[s.id] || 'Hadir'} onChange={e=>setStatus({ ...status, [s.id]: e.target.value })}>
                  {STATUSES.map(x=><option key={x} value={x}>{x}</option>)}
                </select>
              </td>
              <td><input value={notes[s.id]||''} onChange={e=>setNotes({ ...notes, [s.id]: e.target.value })} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
