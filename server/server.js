import 'dotenv/config'
import express from 'express'
import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import dayjs from 'dayjs'
import ExcelJS from 'exceljs'
import PDFDocument from 'pdfkit'
import fs from 'fs'

const app = express()
const PORT = process.env.PORT || 4000
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret'

app.use(express.json())
app.use(cors())
app.use(helmet())
app.use(morgan('dev'))

// DB init
let db
async function initDB(){
  db = await open({ filename: process.env.DATABASE_URL || './data.db', driver: sqlite3.Database })
  const schema = fs.readFileSync('./schema.sql', 'utf8')
  await db.exec(schema)
  // seed admin if not exists
  const user = await db.get('SELECT * FROM users WHERE username = ?', 'admin')
  if(!user){
    const hash = await bcrypt.hash('admin123',10)
    await db.run('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)','admin',hash,'admin')
    console.log('Seeded default admin: admin/admin123')
  }
}
await initDB()

// auth middleware
function auth(role){
  return (req,res,next)=>{
    const authHeader = req.headers.authorization || ''
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null
    if(!token) return res.status(401).json({error:'Unauthorized'})
    try{
      const payload = jwt.verify(token, JWT_SECRET)
      req.user = payload
      if(role && payload.role !== role && payload.role !== 'admin'){
        return res.status(403).json({error:'Forbidden'})
      }
      next()
    }catch(e){ return res.status(401).json({error:'Invalid token'}) }
  }
}

// routes
app.get('/', (_req,res)=>{
  res.json({ ok:true, name:'INFORMATIKA SATAP 01 DENTE TELADAS', now: dayjs().format('YYYY-MM-DD HH:mm:ss') })
})

// login
app.post('/api/login', async (req,res)=>{
  const { username, password } = req.body
  const user = await db.get('SELECT * FROM users WHERE username=?', username)
  if(!user) return res.status(401).json({error:'Invalid credentials'})
  const ok = await bcrypt.compare(password, user.password_hash)
  if(!ok) return res.status(401).json({error:'Invalid credentials'})
  const token = jwt.sign({ id:user.id, username:user.username, role:user.role }, JWT_SECRET, { expiresIn:'12h' })
  res.json({ token })
})

// students CRUD
app.get('/api/students', auth(), async (req,res)=>{
  const { class_level } = req.query
  let rows
  if(class_level) rows = await db.all('SELECT * FROM students WHERE class_level=? ORDER BY name', class_level)
  else rows = await db.all('SELECT * FROM students ORDER BY class_level, name')
  res.json(rows)
})

app.post('/api/students', auth(), async (req,res)=>{
  const { nisn, name, class_level, gender, birth_date } = req.body
  const { lastID } = await db.run('INSERT INTO students (nisn,name,class_level,gender,birth_date) VALUES (?,?,?,?,?)', nisn, name, class_level, gender, birth_date)
  const row = await db.get('SELECT * FROM students WHERE id=?', lastID)
  res.json(row)
})

app.put('/api/students/:id', auth(), async (req,res)=>{
  const { id } = req.params
  const { nisn, name, class_level, gender, birth_date } = req.body
  await db.run('UPDATE students SET nisn=?, name=?, class_level=?, gender=?, birth_date=? WHERE id=?', nisn, name, class_level, gender, birth_date, id)
  const row = await db.get('SELECT * FROM students WHERE id=?', id)
  res.json(row)
})

app.delete('/api/students/:id', auth('admin'), async (req,res)=>{
  const { id } = req.params
  await db.run('DELETE FROM students WHERE id=?', id)
  res.json({ ok:true })
})

// attendance
app.get('/api/attendance', auth(), async (req,res)=>{
  const { class_level, date } = req.query
  let query = `SELECT a.*, s.name, s.class_level FROM attendance a JOIN students s ON s.id = a.student_id WHERE 1=1`
  let params = []
  if(class_level){ query += ' AND s.class_level=?'; params.push(class_level) }
  if(date){ query += ' AND a.date=?'; params.push(date) }
  const rows = await db.all(query, ...params)
  res.json(rows)
})

app.post('/api/attendance', auth(), async (req,res)=>{
  const { records, date } = req.body // [{student_id, status, notes}]
  const d = date || dayjs().format('YYYY-MM-DD')
  const tx = await db.run('BEGIN')
  try{
    for(const r of records){
      await db.run('INSERT INTO attendance (student_id,date,status,notes) VALUES (?,?,?,?)', r.student_id, d, r.status, r.notes || null)
    }
    await db.run('COMMIT')
    res.json({ ok:true })
  }catch(e){
    await db.run('ROLLBACK')
    res.status(400).json({ error: e.message })
  }
})

// grades
app.get('/api/grades', auth(), async (req,res)=>{
  const { class_level, term, month } = req.query
  let query = `SELECT g.*, s.name, s.class_level FROM grades g JOIN students s ON s.id=g.student_id WHERE 1=1`
  const params = []
  if(class_level){ query += ' AND s.class_level=?'; params.push(class_level) }
  if(term){ query += ' AND g.term=?'; params.push(term) }
  if(month){ query += ' AND substr(g.date,1,7)=?'; params.push(month) }
  const rows = await db.all(query, ...params)
  res.json(rows)
})

app.post('/api/grades', auth(), async (req,res)=>{
  const { student_id, assessment_type, date, score, term } = req.body
  const { lastID } = await db.run('INSERT INTO grades (student_id, assessment_type, date, score, term) VALUES (?,?,?,?,?)', student_id, assessment_type, date, score, term)
  const row = await db.get('SELECT * FROM grades WHERE id=?', lastID)
  res.json(row)
})

// assessment interventions (asesmen lanjutan)
app.get('/api/interventions', auth(), async (req,res)=>{
  const rows = await db.all('SELECT i.*, s.name, s.class_level FROM interventions i JOIN students s ON s.id=i.student_id ORDER BY i.created_at DESC')
  res.json(rows)
})

app.post('/api/interventions', auth(), async (req,res)=>{
  const { student_id, reason, plan, follow_up_date } = req.body
  const { lastID } = await db.run('INSERT INTO interventions (student_id, reason, plan, follow_up_date) VALUES (?,?,?,?)', student_id, reason, plan, follow_up_date)
  const row = await db.get('SELECT * FROM interventions WHERE id=?', lastID)
  res.json(row)
})

app.delete('/api/interventions/:id', auth('admin'), async (req,res)=>{
  const { id } = req.params
  await db.run('DELETE FROM interventions WHERE id=?', id)
  res.json({ ok:true })
})

// dashboard stats
app.get('/api/dashboard', auth(), async (_req,res)=>{
  const totalStudents = (await db.get('SELECT COUNT(*) as c FROM students')).c
  const today = dayjs().format('YYYY-MM-DD')
  const attendanceToday = await db.all(`
    SELECT status, COUNT(*) as c 
    FROM attendance WHERE date=? GROUP BY status`, today)
  const byClass = await db.all(`
    SELECT class_level, COUNT(*) as c FROM students GROUP BY class_level ORDER BY class_level`)
  const gradeAvg = await db.all(`
    SELECT s.class_level, AVG(g.score) as avg_score
    FROM grades g JOIN students s ON s.id=g.student_id
    GROUP BY s.class_level`)
  res.json({ totalStudents, attendanceToday, byClass, gradeAvg, today })
})

// exports
app.get('/api/export/attendance.xlsx', auth(), async (req,res)=>{
  const { date } = req.query
  const d = date || dayjs().format('YYYY-MM-DD')
  const rows = await db.all(`
    SELECT s.class_level, s.name, a.status, a.notes 
    FROM attendance a JOIN students s ON s.id=a.student_id
    WHERE a.date=?
    ORDER BY s.class_level, s.name
  `, d)
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Absensi '+d)
  ws.addRow(['Kelas','Nama','Status','Catatan'])
  rows.forEach(r=> ws.addRow([r.class_level, r.name, r.status, r.notes || '']))
  const buf = await wb.xlsx.writeBuffer()
  res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.setHeader('Content-Disposition',`attachment; filename=absensi_${d}.xlsx`)
  res.send(Buffer.from(buf))
})

app.get('/api/export/grades.pdf', auth(), async (req,res)=>{
  const { term } = req.query
  const doc = new PDFDocument({ margin: 36 })
  const filename = `rekap_nilai_${term||'Semua'}.pdf`
  res.setHeader('Content-Type','application/pdf')
  res.setHeader('Content-Disposition',`attachment; filename=${filename}`)
  doc.fontSize(16).text('Rekapan Nilai Informatika', { align:'center' })
  if(term) doc.moveDown().fontSize(12).text('Periode: '+term, { align:'center' })
  doc.moveDown()
  const rows = await db.all(`
    SELECT s.class_level, s.name, g.assessment_type, g.date, g.score, g.term
    FROM grades g JOIN students s ON s.id=g.student_id
    ${term ? 'WHERE g.term=?' : ''}
    ORDER BY s.class_level, s.name, g.date
  `, ...(term?[term]:[]))
  rows.forEach(r=>{
    doc.fontSize(10).text(`Kelas ${r.class_level} - ${r.name} - ${r.assessment_type} - ${r.date} - Skor: ${r.score} - ${r.term}`)
  })
  doc.end()
  doc.pipe(res)
})

// admin-only: delete any grade or attendance
app.delete('/api/grades/:id', auth('admin'), async (req,res)=>{
  await db.run('DELETE FROM grades WHERE id=?', req.params.id)
  res.json({ ok:true })
})

app.delete('/api/attendance/:id', auth('admin'), async (req,res)=>{
  await db.run('DELETE FROM attendance WHERE id=?', req.params.id)
  res.json({ ok:true })
})

app.listen(PORT, ()=>{
  console.log(`Server running on http://localhost:${PORT}`)
})
