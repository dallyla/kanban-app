const express = require('express');
const router = express.Router();
const db = require('../db.cjs');

// GET all tasks (optionally filtered by column_id)
router.get('/', (req, res) => {
  const { column_id } = req.query;
  let tasks;
  if (column_id) {
    tasks = db.prepare('SELECT * FROM tasks WHERE column_id = ? ORDER BY position ASC').all(column_id);
  } else {
    tasks = db.prepare('SELECT * FROM tasks ORDER BY position ASC').all();
  }
  res.json(tasks);
});

// GET tasks with stats for dashboard
router.get('/stats', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as count FROM tasks').get().count;
  
  const today = new Date().toISOString().split('T')[0];
  const completedToday = db.prepare(
    "SELECT COUNT(*) as count FROM tasks WHERE completed_at LIKE ? || '%'"
  ).get(today).count;

  const doneColumns = db.prepare("SELECT id FROM columns WHERE LOWER(title) = 'done'").all();
  const doneIds = doneColumns.map(c => c.id);
  
  let completedTotal = 0;
  if (doneIds.length > 0) {
    const placeholders = doneIds.map(() => '?').join(',');
    completedTotal = db.prepare(
      `SELECT COUNT(*) as count FROM tasks WHERE column_id IN (${placeholders})`
    ).get(...doneIds).count;
  }

  const byPriority = db.prepare(
    'SELECT priority, COUNT(*) as count FROM tasks GROUP BY priority'
  ).all();

  // Last 7 days activity
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en', { weekday: 'short' });
    
    const count = db.prepare(
      "SELECT COUNT(*) as count FROM tasks WHERE completed_at LIKE ? || '%'"
    ).get(dateStr).count;
    
    days.push({ date: dateStr, label: dayLabel, count });
  }

  res.json({
    total,
    completedToday,
    completedTotal,
    active: total - completedTotal,
    completionRate: total > 0 ? Math.round((completedTotal / total) * 100) : 0,
    byPriority,
    weeklyActivity: days
  });
});

// POST create task
router.post('/', (req, res) => {
  const { title, description, priority, column_id } = req.body;
  if (!title || !column_id) return res.status(400).json({ error: 'Title and column_id are required' });
  
  const maxPos = db.prepare('SELECT MAX(position) as max FROM tasks WHERE column_id = ?').get(column_id);
  const position = (maxPos.max ?? -1) + 1;
  
  const result = db.prepare(
    'INSERT INTO tasks (title, description, priority, column_id, position) VALUES (?, ?, ?, ?, ?)'
  ).run(title, description || '', priority || 'medium', column_id, position);
  
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(task);
});

// PUT update task
router.put('/:id', (req, res) => {
  const { title, description, priority } = req.body;
  const { id } = req.params;
  
  db.prepare(
    'UPDATE tasks SET title = COALESCE(?, title), description = COALESCE(?, description), priority = COALESCE(?, priority) WHERE id = ?'
  ).run(title, description, priority, id);
  
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

// PATCH move task to another column
router.patch('/:id/move', (req, res) => {
  const { column_id, position } = req.body;
  const { id } = req.params;
  
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  // Check if moving to a "Done" column
  const targetCol = db.prepare('SELECT * FROM columns WHERE id = ?').get(column_id);
  const isDone = targetCol && targetCol.title.toLowerCase() === 'done';
  const wasDone = false; // We'll check the source column
  const sourceCol = db.prepare('SELECT * FROM columns WHERE id = ?').get(task.column_id);
  const wasInDone = sourceCol && sourceCol.title.toLowerCase() === 'done';

  let completedAt = task.completed_at;
  if (isDone && !wasInDone) {
    completedAt = new Date().toISOString();
  } else if (!isDone && wasInDone) {
    completedAt = null;
  }

  db.prepare(
    'UPDATE tasks SET column_id = ?, position = ?, completed_at = ? WHERE id = ?'
  ).run(column_id, position ?? 0, completedAt, id);

  // Re-order tasks in the target column
  const tasksInColumn = db.prepare(
    'SELECT id FROM tasks WHERE column_id = ? AND id != ? ORDER BY position ASC'
  ).all(column_id, id);
  
  const update = db.prepare('UPDATE tasks SET position = ? WHERE id = ?');
  const targetPos = position ?? tasksInColumn.length;
  let pos = 0;
  tasksInColumn.forEach((t, i) => {
    if (pos === targetPos) pos++;
    update.run(pos, t.id);
    pos++;
  });
  update.run(targetPos, id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  res.json(updated);
});

// DELETE task
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  res.json({ success: true });
});

module.exports = router;
