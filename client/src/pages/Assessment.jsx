import React, { useEffect, useState } from 'react'
import api, { setAuth } from '../services/api'

export default function Assessment({ token }){
  const [lowList, setLowList] = useState([])
  const [students, setStudents] = useState([])
  const [classLevel, setClassLevel] = useState(7)
  const [selected, setSelected] = useState(null)
  const [reason, setReason] = useState('Nilai rendah pada penilaian terakhir')
  const [plan, setPlan] = useState('Tugas pengayaan + sesi bimbingan 2x/minggu')
  const [followUp, setFollowUp] = useState('')

  useEffect(()=>{
    if(token){
      setAuth(token)
      api.get('/api/students', { params:{ class_level: classLevel } }).then(r=>{
        setStudents(r.data); setSelected(r.data[0]?.id || null)
      })
      // cari siswa dengan nilai terakhir < 70
      api.get('/api/grades', { params:{ class_level: classLevel } }).then(r=>{
        const lastByStudent = {}
        r.data.forEach(g=>{
          lastByStudent[g.student_id] = g
        })
        const low = Object.values(lastByStudent).filter(g=>g.score < 70)
        setLowList(low)
      })
    }
  },[token, classLevel])

  const addIntervention = async ()=>{
    if(!selected) return alert('Pilih siswa')
    await api.post('/api/interventions', { student_id:selected, reason, plan, follow_up_date: followUp || null })
    alert('Intervensi/asesmen lanjutan ditambahkan')
  }

  return (
    <div>
      <h2 style={{ fontSize:24, fontWeight:700, margin:'12px 0' }}>Asesmen Lanjutan</h2>
      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
        <label>Kelas:
          <select value={classLevel} onChange={e=>setClassLevel(Number(e.target.value))}>
            <option value={7}>7</option><option value={8}>8</option><option value={9}>9</option>
          </select>
        </label>
        <span>Deteksi otomatis siswa berisiko (nilai terakhir &lt; 70): {lowList.length} siswa</span>
      </div>
      <div style={{ marginTop:12, background:'white', padding:16, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
        <h3>Buat Rencana Intervensi</h3>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <label>Siswa:
            <select value={selected || ''} onChange={e=>setSelected(Number(e.target.value))}>
              {students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label>Follow up (opsional): <input type="date" value={followUp} onChange={e=>setFollowUp(e.target.value)} /></label>
          <label style={{ gridColumn:'1 / -1' }}>Alasan:
            <input value={reason} onChange={e=>setReason(e.target.value)} />
          </label>
          <label style={{ gridColumn:'1 / -1' }}>Rencana:
            <textarea rows="3" value={plan} onChange={e=>setPlan(e.target.value)} />
          </label>
        </div>
        <button onClick={addIntervention} style={{ marginTop:12 }}>Simpan Intervensi</button>
      </div>
    </div>
  )
}
