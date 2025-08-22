import React, { useEffect, useState } from 'react'
import api, { setAuth } from '../services/api'

export default function Admin({ token }){
  const [students, setStudents] = useState([])
  const [form, setForm] = useState({ name:'', class_level:7, nisn:'' })

  const load = ()=>{
    api.get('/api/students').then(r=> setStudents(r.data))
  }

  useEffect(()=>{
    if(token){ setAuth(token); load() }
  },[token])

  const add = async ()=>{
    await api.post('/api/students', form)
    setForm({ name:'', class_level:7, nisn:'' })
    load()
  }

  const del = async (id)=>{
    if(!confirm('Hapus?')) return
    await api.delete('/api/students/'+id)
    load()
  }

  return (
    <div>
      <h2 style={{ fontSize:24, fontWeight:700, margin:'12px 0' }}>Admin</h2>
      <div style={{ background:'white', padding:16, borderRadius:12, marginBottom:16 }}>
        <h3>Tambah Siswa</h3>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          <input placeholder="NISN" value={form.nisn} onChange={e=>setForm({ ...form, nisn:e.target.value })} />
          <input placeholder="Nama" value={form.name} onChange={e=>setForm({ ...form, name:e.target.value })} />
          <select value={form.class_level} onChange={e=>setForm({ ...form, class_level:Number(e.target.value) })}>
            <option value={7}>7</option><option value={8}>8</option><option value={9}>9</option>
          </select>
          <button onClick={add}>Tambah</button>
        </div>
      </div>

      <table width="100%" style={{ background:'white', borderRadius:12, overflow:'hidden' }}>
        <thead style={{ background:'#e5e7eb' }}><tr><th>NISN</th><th>Nama</th><th>Kelas</th><th>Aksi</th></tr></thead>
        <tbody>
          {students.map(s=>(
            <tr key={s.id}>
              <td style={{ padding:8 }}>{s.nisn}</td>
              <td>{s.name}</td>
              <td>{s.class_level}</td>
              <td><button onClick={()=>del(s.id)}>Hapus</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop:8, fontSize:12, color:'#6b7280' }}>
        *Admin dapat melihat, mengedit, dan menghapus data.
      </p>
    </div>
  )
}
