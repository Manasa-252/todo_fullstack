// filepath: /C:/Users/test account/Desktop/todo-next/lib/db.js
import mysql from 'mysql2/promise';

const pool = await mysql.createConnection({
  host: '127.0.0.1',
  port: '3308',
  user: 'root',
  password: 'Welcome@123',
  database: 'next'
});

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const [rows] = await pool.query('SELECT * FROM todos');
      res.status(200).json(rows);
    } 
    else if (req.method === 'POST') {
      const { task } = req.body;
      if (!task) return res.status(400).json({ message: 'Task is required' });

      const [result] = await pool.execute('INSERT INTO todos (task) VALUES (?)', [task]);
      res.status(201).json({ message: 'Task added', insertId: result.insertId });
    } 
    else if (req.method === 'PUT') {
      const { id, task } = req.body;
      if (!id || !task) return res.status(400).json({ message: 'ID and task are required' });

      await pool.execute('UPDATE todos SET task = ? WHERE id = ?', [task, id]);
      res.status(200).json({ message: 'Task updated' });
    } 
    else if (req.method === 'DELETE') {
      const { id } = req.body;
      if (!id) return res.status(400).json({ message: 'ID is required' });

      await pool.execute('DELETE FROM todos WHERE id = ?', [id]);
      res.status(200).json({ message: 'Task deleted' });
    } 
    else {
      res.status(405).json({ message: 'Method not allowed' });
    }
  } 
  catch (error) {
    console.error('Database Error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
