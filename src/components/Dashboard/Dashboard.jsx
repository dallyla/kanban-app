import { useState, useEffect } from 'react';
import { api } from '../../hooks/useApi';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getTaskStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load stats:', err);
      }
    };
    load();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (!stats) {
    return (
      <div className="dashboard">
        <div className="dashboard-greeting">
          <h2>{getGreeting()} 👋</h2>
          <p>Loading your productivity stats...</p>
        </div>
      </div>
    );
  }

  const maxActivity = Math.max(...stats.weeklyActivity.map(d => d.count), 1);

  const priorityData = {
    high: stats.byPriority.find(p => p.priority === 'high')?.count || 0,
    medium: stats.byPriority.find(p => p.priority === 'medium')?.count || 0,
    low: stats.byPriority.find(p => p.priority === 'low')?.count || 0,
  };
  const totalPriority = priorityData.high + priorityData.medium + priorityData.low || 1;

  return (
    <div className="dashboard">
      <div className="dashboard-greeting">
        <h2>{getGreeting()} 👋</h2>
        <p>Here's an overview of your tasks and productivity.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon purple">📋</div>
          </div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon green">✅</div>
          </div>
          <div className="stat-value">{stats.completedToday}</div>
          <div className="stat-label">Completed Today</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon orange">🔥</div>
          </div>
          <div className="stat-value">{stats.active}</div>
          <div className="stat-label">Active Tasks</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-card-icon blue">📈</div>
          </div>
          <div className="stat-value">{stats.completionRate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3 className="chart-card-title">Weekly Activity</h3>
          <div className="bar-chart">
            {stats.weeklyActivity.map((day, i) => (
              <div key={i} className="bar-wrapper">
                <span className="bar-value">{day.count}</span>
                <div
                  className="bar"
                  style={{ height: `${(day.count / maxActivity) * 100}%` }}
                />
                <span className="bar-label">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-card-title">Priority Breakdown</h3>
          <div className="priority-breakdown">
            <div className="priority-item">
              <div className="priority-dot" style={{ background: 'var(--priority-high)' }} />
              <div className="priority-info">
                <div className="priority-name">High</div>
                <div className="priority-bar-bg">
                  <div className="priority-bar-fill" style={{ width: `${(priorityData.high / totalPriority) * 100}%`, background: 'var(--priority-high)' }} />
                </div>
              </div>
              <span className="priority-count">{priorityData.high}</span>
            </div>

            <div className="priority-item">
              <div className="priority-dot" style={{ background: 'var(--priority-medium)' }} />
              <div className="priority-info">
                <div className="priority-name">Medium</div>
                <div className="priority-bar-bg">
                  <div className="priority-bar-fill" style={{ width: `${(priorityData.medium / totalPriority) * 100}%`, background: 'var(--priority-medium)' }} />
                </div>
              </div>
              <span className="priority-count">{priorityData.medium}</span>
            </div>

            <div className="priority-item">
              <div className="priority-dot" style={{ background: 'var(--priority-low)' }} />
              <div className="priority-info">
                <div className="priority-name">Low</div>
                <div className="priority-bar-bg">
                  <div className="priority-bar-fill" style={{ width: `${(priorityData.low / totalPriority) * 100}%`, background: 'var(--priority-low)' }} />
                </div>
              </div>
              <span className="priority-count">{priorityData.low}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
