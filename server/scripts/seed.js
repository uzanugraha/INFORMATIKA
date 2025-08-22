import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import bcrypt from 'bcryptjs'
import fs from 'fs'

async function run(){
  const db = await open({ filename: './data.db', driver: sqlite3.Database })
  const schema = fs.readFileSync('./schema.sql','utf8')
  await db.exec(schema)
  const hash = await bcrypt.hash('admin123',10)
  try{
    await db.run('INSERT INTO users (username,password_hash,role) VALUES (?,?,?)','admin',hash,'admin')
  }catch{}
  // demo students
  const names7 = ['Ayu','Budi','Citra']
  const names8 = ['Damar','Eka','Fajar']
  const names9 = ['Gita','Hadi','Intan']
  let id = 1000
  for(const n of names7){ await db.run('INSERT INTO students (nisn,name,class_level) VALUES (?,?,?)', String(id++), n, 7) }
  for(const n of names8){ await db.run('INSERT INTO students (nisn,name,class_level) VALUES (?,?,?)', String(id++), n, 8) }
  for(const n of names9){ await db.run('INSERT INTO students (nisn,name,class_level) VALUES (?,?,?)', String(id++), n, 9) }
  console.log('Seeded demo data.')
}
run()
