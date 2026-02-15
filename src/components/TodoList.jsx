import TodoItem from './TodoItem'

function TodoList({ todos, onEdit, onDelete }) {
  if (todos.length === 0) {
    return (
      <ul className="todo-list">
        <li className="empty">할 일이 없습니다.</li>
      </ul>
    )
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default TodoList
