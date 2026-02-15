function TodoForm({ value, onChange, onSubmit }) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="할 일을 입력하세요."
      />
      <button type="submit">추가</button>
    </form>
  )
}

export default TodoForm
