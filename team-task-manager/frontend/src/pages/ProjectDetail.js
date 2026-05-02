import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProject, getProjectTasks, createTask, updateTask, deleteTask, addMember, removeMember } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const STATUS_COLUMNS = [
  { key: 'pending', label: 'Pending', icon: '⏳' },
  { key: 'in-progress', label: 'In Progress', icon: '🔄' },
  { key: 'completed', label: 'Completed', icon: '✅' },
];

const isOverdue = (task) =>
  task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tasks');

  // Modals
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' });
  const [memberForm, setMemberForm] = useState({ email: '', role: 'member' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [pRes, tRes] = await Promise.all([getProject(id), getProjectTasks(id)]);
      setProject(pRes.data.project);
      setTasks(tRes.data.tasks);
    } catch (err) {
      toast.error('Failed to load project');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const myRole = project?.members?.find(m => m.user._id === user._id)?.role;
  const isAdmin = myRole === 'admin';

  // Task CRUD
  const openCreateTask = () => {
    setEditingTask(null);
    setTaskForm({ title: '', description: '', assignedTo: '', priority: 'medium', dueDate: '' });
    setShowTaskModal(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedTo?._id || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    });
    setShowTaskModal(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...taskForm, project: id, assignedTo: taskForm.assignedTo || undefined };
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        toast.success('Task updated!');
      } else {
        await createTask(payload);
        toast.success('Task created!');
      }
      setShowTaskModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await updateTask(taskId, { status });
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));
      toast.success('Status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(taskId);
      toast.success('Task deleted');
      load();
    } catch {
      toast.error('Failed to delete task');
    }
  };

  // Members
  const handleAddMember = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addMember(id, memberForm);
      toast.success('Member added!');
      setShowMemberModal(false);
      setMemberForm({ email: '', role: 'member' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await removeMember(id, userId);
      toast.success('Member removed');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove member');
    }
  };

  if (loading) return <div className="loading"><div className="spinner"></div> Loading project...</div>;
  if (!project) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <button
            onClick={() => navigate('/projects')}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 13, marginBottom: 6, cursor: 'pointer' }}
          >
            ← Back to Projects
          </button>
          <h1 className="page-title">{project.name}</h1>
          {project.description && <p className="page-subtitle">{project.description}</p>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {isAdmin && (
            <>
              <button className="btn btn-secondary" onClick={() => setShowMemberModal(true)}>+ Add Member</button>
              <button className="btn btn-primary" onClick={openCreateTask}>+ New Task</button>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 0 }}>
        {['tasks', 'members'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: 'none', border: 'none', padding: '10px 16px',
              color: activeTab === tab ? 'var(--accent-hover)' : 'var(--text-muted)',
              borderBottom: activeTab === tab ? '2px solid var(--accent)' : '2px solid transparent',
              cursor: 'pointer', fontSize: 14, fontWeight: 500, textTransform: 'capitalize',
              marginBottom: -1
            }}
          >
            {tab} {tab === 'tasks' ? `(${tasks.length})` : `(${project.members?.length})`}
          </button>
        ))}
      </div>

      {/* Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="tasks-columns">
          {STATUS_COLUMNS.map(col => {
            const colTasks = tasks.filter(t => t.status === col.key);
            return (
              <div key={col.key} className="task-column">
                <div className="column-header">
                  <div className="column-title">
                    {col.icon} {col.label}
                    <span className="column-count">{colTasks.length}</span>
                  </div>
                </div>
                <div className="tasks-list">
                  {colTasks.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                      No tasks
                    </div>
                  )}
                  {colTasks.map(task => (
                    <div key={task._id} className={`task-card ${isOverdue(task) ? 'overdue' : ''} ${task.status === 'completed' ? 'completed' : ''}`}>
                      <div className="task-title">{task.title}</div>
                      {task.description && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{task.description}</div>
                      )}
                      <div className="task-meta">
                        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                        {isOverdue(task) && <span className="badge badge-overdue">Overdue</span>}
                        {task.assignedTo && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            👤 {task.assignedTo.name}
                          </span>
                        )}
                        {task.dueDate && (
                          <span style={{ fontSize: 12, color: isOverdue(task) ? 'var(--danger)' : 'var(--text-muted)' }}>
                            📅 {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>

                      {/* Status changer */}
                      <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {STATUS_COLUMNS.filter(s => s.key !== task.status).map(s => (
                          <button
                            key={s.key}
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleStatusChange(task._id, s.key)}
                            style={{ fontSize: 11, padding: '4px 8px' }}
                          >
                            → {s.label}
                          </button>
                        ))}
                        {isAdmin && (
                          <>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEditTask(task)} style={{ fontSize: 11, padding: '4px 8px' }}>Edit</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTask(task._id)} style={{ fontSize: 11, padding: '4px 8px' }}>Delete</button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Members Tab */}
      {activeTab === 'members' && (
        <div className="card" style={{ maxWidth: 560 }}>
          <div className="card-header">
            <h2 className="card-title">Team Members</h2>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowMemberModal(true)}>+ Add</button>
            )}
          </div>
          {project.members?.map(m => (
            <div key={m.user._id} className="member-row">
              <div className="avatar">{m.user.name?.charAt(0).toUpperCase()}</div>
              <div className="member-info">
                <div className="member-name">{m.user.name} {m.user._id === user._id && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>(you)</span>}</div>
                <div className="member-email">{m.user.email}</div>
              </div>
              <span className={`badge badge-${m.role}`}>{m.role}</span>
              {isAdmin && m.user._id !== project.owner._id && (
                <button className="btn btn-danger btn-sm" onClick={() => handleRemoveMember(m.user._id)}>Remove</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Task Modal */}
      {showTaskModal && (
        <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingTask ? 'Edit Task' : 'New Task'}</h2>
              <button className="modal-close" onClick={() => setShowTaskModal(false)}>×</button>
            </div>
            <form onSubmit={handleTaskSubmit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-input" placeholder="Task title" value={taskForm.title}
                  onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" placeholder="Optional description" value={taskForm.description}
                  onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Assign To</label>
                  <select className="form-select" value={taskForm.assignedTo}
                    onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })}>
                    <option value="">Unassigned</option>
                    {project.members?.map(m => (
                      <option key={m.user._id} value={m.user._id}>{m.user.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select className="form-select" value={taskForm.priority}
                    onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input className="form-input" type="date" value={taskForm.dueDate}
                  onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTaskModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {showMemberModal && (
        <div className="modal-overlay" onClick={() => setShowMemberModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Add Member</h2>
              <button className="modal-close" onClick={() => setShowMemberModal(false)}>×</button>
            </div>
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input className="form-input" type="email" placeholder="member@example.com"
                  value={memberForm.email} onChange={e => setMemberForm({ ...memberForm, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-select" value={memberForm.role}
                  onChange={e => setMemberForm({ ...memberForm, role: e.target.value })}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowMemberModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
