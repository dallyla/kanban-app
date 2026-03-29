import { useState, useRef } from 'react';
import TaskCard from './TaskCard';

export default function Column({ column, tasks, onAddTask, onEditTask, onDeleteTask, onDragDrop, onRenameColumn, onDeleteColumn }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(column.title);
  const renameRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (data.fromColumnId !== column.id) {
        onDragDrop(data.taskId, column.id, data.fromColumnId);
      }
    } catch {}
  };

  const handleRename = () => {
    if (renameValue.trim() && renameValue.trim() !== column.title) {
      onRenameColumn(column.id, renameValue.trim());
    }
    setIsRenaming(false);
  };

  const startRenaming = () => {
    setShowMenu(false);
    setIsRenaming(true);
    setRenameValue(column.title);
    setTimeout(() => renameRef.current?.focus(), 50);
  };

  return (
    <div
      className={`kanban-column ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="column-header-wrapper">
        <div className="column-header">
          <div className="column-header-left">
            <div className="column-color-dot" style={{ background: column.color || '#6366f1' }} />
            {isRenaming ? (
              <input
                ref={renameRef}
                className="column-rename-input"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={handleRename}
                onKeyDown={(e) => { if (e.key === 'Enter') handleRename(); if (e.key === 'Escape') setIsRenaming(false); }}
              />
            ) : (
              <>
                <span className="column-title">{column.title}</span>
                <span className="column-count">{tasks.length}</span>
              </>
            )}
          </div>
          <button className="column-menu-btn" onClick={() => setShowMenu(!showMenu)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>
            </svg>
          </button>
        </div>

        {showMenu && (
          <div className="column-menu">
            <button className="column-menu-item" onClick={startRenaming}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Rename
            </button>
            <button className="column-menu-item danger" onClick={() => { setShowMenu(false); onDeleteColumn(column.id); }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
              Delete Column
            </button>
          </div>
        )}
      </div>

      <div className="column-tasks">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No tasks yet</div>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))
        )}
      </div>

      <button className="column-add-btn" onClick={() => onAddTask(column.id)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Add Task
      </button>
    </div>
  );
}
