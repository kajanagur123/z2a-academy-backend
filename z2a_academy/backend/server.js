require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2/promise');
const jwt = require('jsonwebtoken');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// DB pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'z2a_academy',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Admin login - simple compare with env values
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  const ADMIN_USER = process.env.ADMIN_USER || 'Z2A';
  const ADMIN_PASS = process.env.ADMIN_PASS || '1234';
  if (username === ADMIN_USER && password === ADMIN_PASS) {
    const token = jwt.sign({ username }, process.env.JWT_SECRET || 'z2a_secret', { expiresIn: '8h' });
    return res.json({ token });
  }
  res.status(401).send('Invalid credentials');
});

// middleware
function authenticate(req, res, next) {
  const h = req.headers.authorization;
  if(!h || !h.startsWith('Bearer ')) return res.status(401).send('Missing token');
  const token = h.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'z2a_secret');
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).send('Invalid token');
  }
}

// Add student with subjects (admin only)
app.post('/api/admin/students', authenticate, async (req, res) => {
  try {
    const { name, roll, dob, grade, subjects } = req.body;
    if(!name || !roll || !dob || !Array.isArray(subjects) || subjects.length < 1) {
      return res.status(400).send('Missing required fields');
    }
    // calculate totals
    let total = 0;
    subjects.forEach(s=> total += Number(s.marks || 0));
    const percentage = Number((total / (subjects.length * 100) * 100).toFixed(2));
    const pass_fail = subjects.some(s=> Number(s.marks) < 33) ? 'Fail' : 'Pass';

    const conn = await pool.getConnection();
    await conn.beginTransaction();
    // insert student
    const [r] = await conn.query('INSERT INTO students (name, roll, dob, grade, total, percentage, pass_fail) VALUES (?, ?, ?, ?, ?, ?, ?)', 
      [name, roll, dob, grade || null, total, percentage, pass_fail]);
    const studentId = r.insertId;
    // insert subjects
    for(const s of subjects){
      await conn.query('INSERT INTO subjects (student_id, subject_name, marks) VALUES (?, ?, ?)', [studentId, s.subject_name, Number(s.marks)]);
    }
    await conn.commit();
    conn.release();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    if(err && err.code === 'ER_DUP_ENTRY') return res.status(409).send('Roll number already exists');
    res.status(500).send('Server error');
  }
});

// Student portal - get by roll & dob
app.get('/api/students', async (req, res) => {
  try {
    const { roll, dob } = req.query;
    if(!roll || !dob) return res.status(400).send('Missing roll or dob');
    const conn = await pool.getConnection();
    const [rows] = await conn.query('SELECT * FROM students WHERE roll = ? AND dob = ?', [roll, dob]);
    if(rows.length === 0){ conn.release(); return res.status(404).send('Not found'); }
    const student = rows[0];
    const [subjects] = await conn.query('SELECT subject_name, marks FROM subjects WHERE student_id = ?', [student.id]);
    conn.release();
    res.json({
      id: student.id,
      name: student.name,
      roll: student.roll,
      dob: student.dob ? student.dob.toISOString().slice(0,10) : null,
      grade: student.grade,
      total: student.total,
      percentage: student.percentage,
      pass_fail: student.pass_fail,
      subjects
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Admin - get student by roll
app.get('/api/admin/students/:roll', authenticate, async (req, res) => {
  try {
    const roll = req.params.roll;
    const conn = await pool.getConnection();
    const [rows] = await conn.query('SELECT * FROM students WHERE roll = ?', [roll]);
    if(rows.length === 0){ conn.release(); return res.status(404).send('Not found'); }
    const student = rows[0];
    const [subjects] = await conn.query('SELECT subject_name, marks FROM subjects WHERE student_id = ?', [student.id]);
    conn.release();
    res.json({
      id: student.id,
      name: student.name,
      roll: student.roll,
      dob: student.dob ? student.dob.toISOString().slice(0,10) : null,
      grade: student.grade,
      total: student.total,
      percentage: student.percentage,
      pass_fail: student.pass_fail,
      subjects
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// serve frontend
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// fallback
app.get('*', (req,res)=> res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=> console.log('Server running on port', PORT));
