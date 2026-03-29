// frontend/src/pages/Dashboard.jsx
// Main protected page — shows all tasks, lets user create/edit/delete

import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

const STATUS_COLORS = {
  todo:        { bg: '#eff6ff', color: '#1d4ed8', label: 'To Do' },
  in_progress: { bg: '#fffbeb', color: '#b45309', label: 'In Progress' },
  done:        { bg: '#f0fdf4', color: '#15803d', label: 'Done' },
};

const emptyForm = { title: '', description: '', status: 'todo' };

const Dashboard = () => {
  const { user } = useAuth();

  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [form, setForm]           = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm]   = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');

  // ── Fetch all tasks on mount ──────────────────────────────────────────────
  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await api.get('/tasks');
      setTasks(res.data.data);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  const showMsg = (msg, isError = false) => {
    isError ? setError(msg) : setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 3000);
  };

  // ── Create or Update ─────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, form);
        showMsg('Task updated successfully!');
      } else {
        await api.post('/tasks', form);
        showMsg('Task created successfully!');
      }
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong.';
      showMsg(msg, true);
    }
  };

  // ── Edit — prefill the form ───────────────────────────────────────────────
  const handleEdit = (task) => {
    setForm({ title: task.title, description: task.description || '', status: task.status });
    setEditingId(task.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Delete (admin only) ───────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task permanently?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      showMsg('Task deleted.');
      fetchTasks();
    } catch (err) {
      showMsg(err.response?.data?.message || 'Delete failed.', true);
    }
  };

  const cancelForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      <Navbar />

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h2 style={styles.heading}>My Tasks</h2>
            <p style={styles.subheading}>
              {tasks.length} task{tasks.length !== 1 ? 's' : ''}
              {user?.role === 'admin' ? ' (admin view — all users)' : ''}
            </p>
          </div>
          <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm(emptyForm); }} style={styles.addBtn}>
            {showForm ? '✕ Cancel' : '+ New Task'}
          </button>
        </div>

        {/* Alerts */}
        {error   && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        {/* Task Form */}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>{editingId ? 'Edit Task' : 'Create New Task'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.field}>
                <label style={styles.label}>Title *</label>
                <input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  required placeholder="Enter task title"
                  style={styles.input}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="Optional details..."
                  rows={3}
                  style={{ ...styles.input, resize: 'vertical' }}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Status</label>
                <select
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                  style={styles.input}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={styles.submitBtn}>
                  {editingId ? 'Update Task' : 'Create Task'}
                </button>
                <button type="button" onClick={cancelForm} style={styles.cancelBtn}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Task List */}
        {loading ? (
          <p style={{ textAlign: 'center', color: '#94a3b8', marginTop: '40px' }}>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div style={styles.empty}>
            <p style={{ fontSize: '40px', margin: '0 0 12px' }}>📭</p>
            <p style={{ color: '#94a3b8' }}>No tasks yet. Create your first one!</p>
          </div>
        ) : (
          <div style={styles.taskGrid}>
            {tasks.map(task => {
              const s = STATUS_COLORS[task.status] || STATUS_COLORS.todo;
              return (
                <div key={task.id} style={styles.taskCard}>
                  <div style={styles.taskTop}>
                    <span style={{ ...styles.statusBadge, background: s.bg, color: s.color }}>
                      {s.label}
                    </span>
                    <span style={styles.taskDate}>
                      {new Date(task.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 style={styles.taskTitle}>{task.title}</h4>
                  {task.description && (
                    <p style={styles.taskDesc}>{task.description}</p>
                  )}
                  <div style={styles.taskActions}>
                    <button onClick={() => handleEdit(task)} style={styles.editBtn}>
                      Edit
                    </button>
                    {user?.role === 'admin' && (
                      <button onClick={() => handleDelete(task.id)} style={styles.deleteBtn}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container:   { maxWidth: '900px', margin: '0 auto', padding: '32px 20px' },
  header:      { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' },
  heading:     { margin: '0 0 4px', fontSize: '24px', fontWeight: '700', color: '#1e293b' },
  subheading:  { margin: 0, fontSize: '13px', color: '#64748b' },
  addBtn: {
    background: '#4f46e5', color: '#fff', border: 'none',
    padding: '10px 20px', borderRadius: '8px', cursor: 'pointer',
    fontSize: '14px', fontWeight: '600',
  },
  formCard: {
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px',
    padding: '28px', marginBottom: '28px',
  },
  formTitle: { margin: '0 0 20px', fontSize: '16px', fontWeight: '600', color: '#1e293b' },
  field:     { marginBottom: '16px' },
  label:     { display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' },
  input: {
    width: '100%', padding: '10px 14px', border: '1px solid #d1d5db',
    borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', outline: 'none',
  },
  submitBtn: {
    background: '#4f46e5', color: '#fff', border: 'none',
    padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
  },
  cancelBtn: {
    background: '#fff', color: '#64748b', border: '1px solid #e2e8f0',
    padding: '10px 20px', borderRadius: '8px', cursor: 'pointer',
  },
  taskGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' },
  taskCard: {
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px',
    padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px',
  },
  taskTop:      { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  statusBadge:  { fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px' },
  taskDate:     { fontSize: '11px', color: '#94a3b8' },
  taskTitle:    { margin: 0, fontSize: '15px', fontWeight: '600', color: '#1e293b' },
  taskDesc:     { margin: 0, fontSize: '13px', color: '#64748b', lineHeight: '1.5' },
  taskActions:  { display: 'flex', gap: '8px', marginTop: '4px' },
  editBtn: {
    flex: 1, padding: '7px', background: '#eff6ff', color: '#1d4ed8',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500',
  },
  deleteBtn: {
    flex: 1, padding: '7px', background: '#fef2f2', color: '#dc2626',
    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '500',
  },
  empty: { textAlign: 'center', padding: '60px 20px' },
  error: {
    background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca',
    padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
  },
  success: {
    background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0',
    padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px',
  },
};

export default Dashboard;
