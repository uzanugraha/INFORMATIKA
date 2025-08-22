import React, { useEffect, useState } from 'react'
import api, { setAuth } from '../services/api'

export default function Grades({ token }){
  const [students, setStudents] = useState([])
  const [classLevel, setClassLevel] = useState(7)
  const [assessmentType, setAssessmentType] = useState('Pengetahuan')
  const [term, setTerm] = useState('Bulanan')
  const [date, setDate] = useState(new Date().toISOString().slice(0,10))
  const [score, setScore] = useState(80)
  const [studentId, setStudentId] = useState(null)

  useEffect(()=>{
    if(token){
      setAuth(token)
      api.get('/api/students', { params:{ class_level: classLevel } }).then(r=>{
        setStudents(r.data); setStudentId(r.data[0]?.id || null)
      })
    }
  },[token, classLevel])

  const submit = async ()=>{
    if(!studentId) return alert('Pilih siswa')
    await api.post('/api/grades', { student_id: studentId, assessment_type: assessmentType, date, score: Number(score), term })
    alert('Nilai tersimpan')
  }

  const downloadPDF = ()=>{
    window.open(`http://localhost:4000/api/export/grades.pdf?term=${term}`,'_blank')
  }

  return (
    <div>
      <h2 style={{ fontSize:24, fontWeight:700, margin:'12px 0' }}>Penilaian (Informatika)</h2>
      <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
        <label>Kelas:
          <select value={classLevel} onChange={e=>setClassLevel(Number(e.target.value))}>
            <option value={7}>7</option><option value={8}>8</option><option value={9}>9</option>
          </select>
        </label>
        <label>Siswa:
          <select value={studentId || ''} onChange={e=>setStudentId(Number(e.target.value))}>
            {students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label>Jenis Penilaian:
          <select value={assessmentType} onChange={e=>setAssessmentType(e.target.value)}>
            <option>Pengetahuan</option>
            <option>Keterampilan</option>
            <option>Proyek</option>
            <option>Portofolio</option>
          </select>
        </label>
        <label>Periode:
          <select value={term} onChange={e=>setTerm(e.target.value)}>
            <option>Bulanan</option><option>Semester</option><option>Tahunan</option>
          </select>
        </label>
        <label>Tanggal: <input type="date" value={date} onChange={e=>setDate(e.target.value)} /></label>
        <label>Nilai: <input type="number" value={score} onChange={e=>setScore(e.target.value)} /></label>
        <button onClick={submit}>Simpan</button>
        <button onClick={downloadPDF}>Download Rekap PDF</button>
      </div>
      <p style={{ marginTop:8, fontSize:12, color:'#6b7280' }}>
        *Tersinkron dengan Kurikulum Merdeka & prinsip Pembelajaran Mendalam (fokus pada bukti belajar, proyek, dan umpan balik).
      </p>
    </div>
  )
}
