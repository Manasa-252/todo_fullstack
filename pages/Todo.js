import { useEffect, useState } from "react";

export default function Todo() {
  const [task, setTask] = useState('');
  const [list, setList] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      const response = await fetch('/api/todos');
      const res = await response.json();
      setList(res);
    };

    fetchData();
  }, []);

  const submitHandler = async (event) => {
    event.preventDefault();
    if (task.trim() === '') {
      alert('Please enter a task');
    } else if (list.some(t => t.task === task)) {
      alert('Task already exists');
    } else {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task })
      });
      const res = await response.json();
      if (response.ok) {
        setList([...list, { id: res.insertId, task }]);
        setTask('');
      } else {
        setMessage(res.message || 'Failed to add task');
      }
    }
  };

  const removeBtn = async (id) => {
    const response = await fetch('/api/todos', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    const res = await response.json();
    if (response.ok) {
      setList(list.filter(task => task.id !== id));
    } else {
      setMessage(res.message || 'Failed to remove task');
    }
  };

  const edit = async (id) => {
    const taskToEdit = list.find(task => task.id === id);
    const newTask = prompt('Edit Task', taskToEdit.task);
    if (newTask === '') {
      alert('Please enter a valid task');
      return;
    }
    const response = await fetch('/api/todos', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, task: newTask })
    });
    const res = await response.json();
    if (response.ok) {
      setList(list.map(task => task.id === id ? { ...task, task: newTask } : task));
    } else {
      setMessage(res.message || 'Failed to update task');
    }
  };

  return (
    <>
      <div>
        <form onSubmit={submitHandler}>
          <input type='text' placeholder="Add a new task" value={task} onChange={(event) => setTask(event.target.value)} required />
          <button type="submit">Add</button>
        </form>
      </div>
      {message && <div>{message}</div>}
      <div>
        <ul>
          {list.map((task) => (
            <li key={task.id}>
              <div>{task.task}</div>
              <div>
                <button onClick={() => edit(task.id)}>Edit</button>
                <button onClick={() => removeBtn(task.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}