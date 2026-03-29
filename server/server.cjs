const express = require('express');
const cors = require('cors');
const path = require('path');

const columnsRouter = require('./routes/columns.cjs');
const tasksRouter = require('./routes/tasks.cjs');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/columns', columnsRouter);
app.use('/api/tasks', tasksRouter);

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 Kanban API server running on http://localhost:${PORT}`);
});
