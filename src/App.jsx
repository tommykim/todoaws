import { useEffect, useState } from 'react'
import './App.css'
import TodoForm from './components/TodoForm'
import TodoList from './components/TodoList'

// 모든 API 요청이 향할 기본 주소
const API_URL = 'http://localhost:4000/api/todos'

export default function App() {
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // MySQL에 저장된 목록을 불러온다.
  const fetchTodos = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(API_URL)
      if (!response.ok) throw new Error('load failed')
      const data = await response.json()
      setTodos(data)
    } catch (error) {
      console.error(error)
      alert('목록을 불러오지 못했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  // 새 할 일을 추가하고 서버에도 저장한다.
  const addTodo = async () => {
    const trimmed = input.trim()
    if (!trimmed) return
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed }),
      })
      if (!response.ok) throw new Error('create failed')
      const newTodo = await response.json()
      setTodos((prev) => [newTodo, ...prev])
      setInput('')
    } catch (error) {
      console.error(error)
      alert('항목을 추가하지 못했습니다.')
    }
  }

  // 서버에서 항목을 삭제한 뒤 화면 상태도 갱신한다.
  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('delete failed')
      setTodos((prev) => prev.filter((todo) => todo.id !== id))
    } catch (error) {
      console.error(error)
      alert('항목을 삭제하지 못했습니다.')
    }
  }

  // 프롬프트로 입력받은 새 텍스트를 DB에 반영한다.
  const editTodo = async (id) => {
    const newText = prompt('새로운 내용을 입력하세요.')
    const trimmed = newText?.trim()
    if (!trimmed) return
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed }),
      })
      if (!response.ok) throw new Error('update failed')
      const updated = await response.json()
      setTodos((prev) =>
        prev.map((todo) => (todo.id === id ? updated : todo)),
      )
    } catch (error) {
      console.error(error)
      alert('항목을 수정하지 못했습니다.')
    }
  }

  return (
    <div className="todo-app">
      <h1>Todo List</h1>
      <TodoForm value={input} onChange={setInput} onSubmit={addTodo} />
      {isLoading ? (
        <p>불러오는 중입니다...</p>
      ) : (
        <TodoList todos={todos} onEdit={editTodo} onDelete={deleteTodo} />
      )}
    </div>
  )
}
