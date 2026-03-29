import { useState, useEffect, useCallback } from 'react';
import { api } from '../../hooks/useApi';
import Column from './Column';
import AddTaskModal from './AddTaskModal';

export default function KanbanBoard({ searchQuery }) {
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultColumnId, setDefaultColumnId] = useState(null);
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [cols, tks] = await Promise.all([api.getColumns(), api.getTasks()]);
      setColumns(cols);
      setTasks(tks);
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAddTask = (columnId) => {
    setDefaultColumnId(columnId);
    setEditingTask(null);
    setShowModal(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setDefaultColumnId(task.column_id);
    setShowModal(true);
  };

  const handleSaveTask = async (data) => {
    try {
      if (editingTask) {
        await api.updateTask(editingTask.id, data);
      } else {
        await api.createTask(data);
      }
      await loadData();
      setShowModal(false);
      setEditingTask(null);
    } catch (err) {
      console.error('Failed to save task:', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await api.deleteTask(taskId);
      await loadData();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleDragDrop = async (taskId, toColumnId) => {
    try {
      // Optimistic update
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, column_id: toColumnId } : t));
      await api.moveTask(taskId, { column_id: toColumnId, position: 0 });
      await loadData();
    } catch (err) {
      console.error('Failed to move task:', err);
      await loadData(); // Revert on failure
    }
  };

  const handleAddColumn = async () => {
    if (!newColumnTitle.trim()) return;
    try {
      await api.createColumn({ title: newColumnTitle.trim() });
      setNewColumnTitle('');
      setAddingColumn(false);
      await loadData();
    } catch (err) {
      console.error('Failed to create column:', err);
    }
  };

  const handleRenameColumn = async (id, title) => {
    try {
      await api.updateColumn(id, { title });
      await loadData();
    } catch (err) {
      console.error('Failed to rename column:', err);
    }
  };

  const handleDeleteColumn = async (id) => {
    if (!confirm('Delete this column and all its tasks?')) return;
    try {
      await api.deleteColumn(id);
      await loadData();
    } catch (err) {
      console.error('Failed to delete column:', err);
    }
  };

  const filteredTasks = searchQuery
    ? tasks.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : tasks;

  return (
    <>
      <div className="kanban-board">
        {columns.map(col => (
          <Column
            key={col.id}
            column={col}
            tasks={filteredTasks.filter(t => t.column_id === col.id)}
            onAddTask={handleAddTask}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onDragDrop={handleDragDrop}
            onRenameColumn={handleRenameColumn}
            onDeleteColumn={handleDeleteColumn}
          />
        ))}

        <div className="add-column-wrapper">
          {addingColumn ? (
            <div className="add-column-form">
              <input
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                placeholder="Column title..."
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddColumn();
                  if (e.key === 'Escape') setAddingColumn(false);
                }}
              />
              <div className="add-column-form-actions">
                <button className="btn-sm primary" onClick={handleAddColumn}>Add</button>
                <button className="btn-sm secondary" onClick={() => setAddingColumn(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <button className="add-column-btn" onClick={() => setAddingColumn(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Column
            </button>
          )}
        </div>
      </div>

      {showModal && (
        <AddTaskModal
          task={editingTask}
          columns={columns}
          defaultColumnId={defaultColumnId || (columns[0]?.id)}
          onClose={() => { setShowModal(false); setEditingTask(null); }}
          onSave={handleSaveTask}
        />
      )}
    </>
  );
}
