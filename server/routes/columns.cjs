const express = require('express');
const router = express.Router();
const db = require('../db.cjs');

// GET all columns (ordered by position)
router.get('/', (req, res) => {
  const columns = db.prepare('SELECT * FROM columns ORDER BY position ASC').all();
  res.json(columns);
});

// POST create column
router.post('/', (req, res) => {
  const { title, color } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  
  const maxPos = db.prepare('SELECT MAX(position) as max FROM columns').get();
  const position = (maxPos.max ?? -1) + 1;
  
  const result = db.prepare('INSERT INTO columns (title, position, color) VALUES (?, ?, ?)').run(
    title, position, color || '#6366f1'
  );
  
  const column = db.prepare('SELECT * FROM columns WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(column);
});

// PUT update column
router.put('/:id', (req, res) => {
  const { title, color } = req.body;
  const { id } = req.params;
  
  db.prepare('UPDATE columns SET title = COALESCE(?, title), color = COALESCE(?, color) WHERE id = ?').run(
    title, color, id
  );
  
  const column = db.prepare('SELECT * FROM columns WHERE id = ?').get(id);
  if (!column) return res.status(404).json({ error: 'Column not found' });
  res.json(column);
});

// PUT reorder columns
router.put('/reorder/batch', (req, res) => {
  const { columns } = req.body;
  if (!columns || !Array.isArray(columns)) return res.status(400).json({ error: 'Invalid data' });
  
  const update = db.prepare('UPDATE columns SET position = ? WHERE id = ?');
  const transaction = db.transaction((cols) => {
    cols.forEach((col, index) => update.run(index, col.id));
  });
  transaction(columns);
  
  const result = db.prepare('SELECT * FROM columns ORDER BY position ASC').all();
  res.json(result);
});

// DELETE column
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const column = db.prepare('SELECT * FROM columns WHERE id = ?').get(id);
  if (!column) return res.status(404).json({ error: 'Column not found' });
  
  db.prepare('DELETE FROM columns WHERE id = ?').run(id);
  
  // Re-order remaining columns
  const remaining = db.prepare('SELECT id FROM columns ORDER BY position ASC').all();
  const update = db.prepare('UPDATE columns SET position = ? WHERE id = ?');
  remaining.forEach((col, index) => update.run(index, col.id));
  
  res.json({ success: true });
});

module.exports = router;
