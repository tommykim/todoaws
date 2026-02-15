// Express 서버와 MySQL 풀을 준비한다.
import express from 'express'
import cors from 'cors'
import mysql from 'mysql2/promise'
import swaggerUi from 'swagger-ui-express'
import swaggerDoc from './swagger/swaggerDoc.js'

// MySQL 연결 풀: 질문에서 제시한 설정 그대로 사용한다.
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '0000',
  database: 'test',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

// 테이블이 없다면 아래 DDL을 실행해 두어야 한다.
// CREATE TABLE todos (id INT PRIMARY KEY AUTO_INCREMENT, text VARCHAR(255) NOT NULL);

const app = express()
const PORT = 4000

app.use(cors())
app.use(express.json())
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc))

// 전체 할 일 목록을 조회한다.
app.get('/api/todos', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, text FROM todos ORDER BY id DESC')
    res.json(rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: '목록을 불러오지 못했습니다.' })
  }
})

// 새 할 일을 추가한다.
app.post('/api/todos', async (req, res) => {
  try {
    const { text } = req.body
    if (!text || !text.trim()) {
      return res.status(400).json({ message: '내용을 입력하세요.' })
    }
    const [result] = await pool.query('INSERT INTO todos (text) VALUES (?)', [
      text.trim(),
    ])
    res.status(201).json({ id: result.insertId, text: text.trim() })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: '새 항목을 추가하지 못했습니다.' })
  }
})

// 기존 할 일을 수정한다.
app.put('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { text } = req.body
    if (!text || !text.trim()) {
      return res.status(400).json({ message: '내용을 입력하세요.' })
    }
    await pool.query('UPDATE todos SET text = ? WHERE id = ?', [
      text.trim(),
      id,
    ])
    res.json({ id: Number(id), text: text.trim() })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: '항목을 수정하지 못했습니다.' })
  }
})

// 기존 할 일을 삭제한다.
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const { id } = req.params
    await pool.query('DELETE FROM todos WHERE id = ?', [id])
    res.sendStatus(204)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: '항목을 삭제하지 못했습니다.' })
  }
})

app.listen(PORT, () => {
  console.log(`Todo API 서버가 http://localhost:${PORT} 에서 실행 중입니다.`)
})
