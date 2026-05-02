import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboard } from '../utils/api';

const statusBadge = (task) => {
  const now = new Date();
  if (task.dueDate && new Date(task.dueDate) < now && task.status !== 'completed') {
    return <span className="badge badge-overdue">Overdue</span>;
  }
  const map = { pending: 'badge-pending', 'in-progress': 'badge-in-progress', completed: 'badge-completed' };
  return <span className={`badge ${map[task.status]}`}>{task.status}</span>;
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(res => setSummary(res.data.summary))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner"></div> Loading dashboard...</div>;

  const stats = [
    { label: 'Total Tasks', value: summary?.total || 0, color: '#6366f1' },
    { label: 'Pending', value: summary?.pending || 0, color: '#6b7280' },
    { label: 'In Progress', value: summary?.inProgress || 0, color: '#3b82f6' },
    { label: 'Completed', value: summary?.completed || 0, color: '#10b981' },
    { label: 'Overdue', value: summary?.overdue || 0, color: '#ef4444' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name} 👋</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/projects')}>
          + New Project
        </button>
      </div>

      <div className="stats-grid">
        {stats.map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">My Recent Tasks</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/projects')}>
            View Projects →
          </button>
        </div>

        {!summary?.recentTasks?.length ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">No tasks yet</div>
            <div className="empty-text">Tasks assigned to you will appear here</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {summary.recentTasks.map(task => (
              <div
                key={task._id}
                className={`task-card ${task.status === 'completed' ? 'completed' : ''}`}
                onClick={() => navigate(`/projects/${task.project?._id}`)}
                style={{ cursor: 'pointer' }}
              >
                <div className="task-title">{task.title}</div>
                <div className="task-meta">
                  {statusBadge(task)}
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  {task.project && (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      📁 {task.project.name}
                    </span>
                  )}
                  {task.dueDate && (
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      📅 {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
