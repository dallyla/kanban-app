import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Sidebar from './components/Layout/Sidebar';
import KanbanBoard from './components/Board/KanbanBoard';
import Dashboard from './components/Dashboard/Dashboard';
import './index.css';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('board');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="app-layout">
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* Main */}
      <div className="main-content">
        {/* Mobile header */}
        <div className="mobile-header">
          <button className="hamburger-btn" onClick={() => setSidebarOpen(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Kanban</span>
          <div style={{ width: 24 }} />
        </div>

        {/* Top bar */}
        <div className="top-bar">
          <div className="top-bar-left">
            <h1 className="page-title">
              {currentPage === 'dashboard' ? '📊 Dashboard' : '📋 Board'}
            </h1>
          </div>
          <div className="top-bar-right">
            {currentPage === 'board' && (
              <>
                <div className="search-bar">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"/>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="page-content" style={currentPage === 'board' ? { padding: 0, overflow: 'hidden' } : {}}>
          {currentPage === 'dashboard' ? (
            <Dashboard />
          ) : (
            <KanbanBoard searchQuery={searchQuery} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
