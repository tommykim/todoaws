function TodoItem({ todo, onEdit, onDelete }) {
  return (
    <li className="todo-item">
      <span className="todo-text">{todo.text}</span>
      <div className="button-group">
        <button type="button" onClick={() => onEdit(todo.id)}>
          수정
        </button>
        <button type="button" onClick={() => onDelete(todo.id)}>
          삭제
        </button>
      </div>
    </li>
  )
}

export default TodoItem
