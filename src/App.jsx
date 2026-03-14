import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Edit3, Trash2, PlusCircle, CheckCircle2, Circle, X, CheckSquare, Layers, Clock } from 'lucide-react';
import './App.css';

const INITIAL_TASKS = [
  { id: uuidv4(), title: 'Design Database Schema', description: 'Create ERD and outline tables for users, tasks, and settings.', status: 'todo', priority: 'high' },
  { id: uuidv4(), title: 'Setup Authentication', description: 'Implement JWT based auth and secure routes.', status: 'in-progress', priority: 'high' },
  { id: uuidv4(), title: 'UI Concept Art', description: 'Draft a mockup using Figma for dark mode dashboard.', status: 'done', priority: 'medium' },
];

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      return JSON.parse(saved);
    }
    return INITIAL_TASKS;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium'
  });

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const openModalForAdd = () => {
    setEditingTask(null);
    setFormData({ title: '', description: '', status: 'todo', priority: 'medium' });
    setIsModalOpen(true);
  };

  const openModalForEdit = (task) => {
    setEditingTask(task.id);
    setFormData({ title: task.title, description: task.description, status: task.status, priority: task.priority });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    if (editingTask) {
      // UPDATE
      setTasks(tasks.map(t => t.id === editingTask ? { ...t, ...formData } : t));
    } else {
      // CREATE
      setTasks([{ id: uuidv4(), ...formData }, ...tasks]);
    }
    closeModal();
  };

  const deleteTask = (id) => {
    // DELETE
    setTasks(tasks.filter(t => t.id !== id));
  };

  const toggleStatus = (task) => {
    // QUICK UPDATE
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
  };

  // Metrics (READ)
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
  
  return (
    <div className="app-container">
      <header>
        <h1><Layers size={36} color="#a855f7" /> Taskify Platform</h1>
        <button className="btn btn-primary" onClick={openModalForAdd}>
          <PlusCircle size={20} />
          New Task
        </button>
      </header>

      {/* Metrics Section */}
      <section className="metrics">
        <div className="glass metric-card">
          <span className="metric-title">Total Tasks</span>
          <span className="metric-value">{totalTasks}</span>
        </div>
        <div className="glass metric-card" style={{ borderBottom: '4px solid var(--success)'}}>
          <span className="metric-title">Completed</span>
          <span className="metric-value">{completedTasks}</span>
        </div>
        <div className="glass metric-card" style={{ borderBottom: '4px solid var(--warning)'}}>
          <span className="metric-title">In Progress</span>
          <span className="metric-value">{inProgressTasks}</span>
        </div>
      </section>

      {/* List Section */}
      <main className="glass list-container">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <CheckSquare size={64} opacity={0.5} />
            <h2>No Tasks Found</h2>
            <p>You have completed everything. Add a new task to get started.</p>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map(task => (
              <div className="task-item" key={task.id}>
                
                {/* Checkbox */}
                <button className="btn-icon" onClick={() => toggleStatus(task)} style={{color: task.status === 'done' ? 'var(--success)' : 'var(--text-muted)'}}>
                  {task.status === 'done' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                </button>

                {/* Content */}
                <div className="task-info">
                  <span className="task-title" style={{ textDecoration: task.status === 'done' ? 'line-through' : 'none', color: task.status === 'done' ? 'var(--text-muted)' : 'var(--text-main)'}}>
                    {task.title}
                  </span>
                  <span className="task-desc">{task.description}</span>
                </div>

                {/* Badges */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span className={`badge status-${task.status}`}>
                    {task.status.replace('-', ' ')}
                  </span>
                  <span className={`badge priority-${task.priority}`}>
                    {task.priority}
                  </span>
                </div>

                {/* Actions */}
                <div className="task-actions">
                  <button className="btn-icon" style={{color: 'var(--primary)'}} onClick={() => openModalForEdit(task)}>
                    <Edit3 size={20} />
                  </button>
                  <button className="btn-icon" style={{color: 'var(--danger)'}} onClick={() => deleteTask(task.id)}>
                    <Trash2 size={20} />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal / Form */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="glass modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
              <button className="btn-icon" onClick={closeModal}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Task Title</label>
                <input 
                  type="text" 
                  name="title" 
                  className="form-control" 
                  placeholder="E.g., Implement Search Feature"
                  value={formData.title} 
                  onChange={handleChange} 
                  required 
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description" 
                  className="form-control" 
                  rows="3" 
                  placeholder="Detailed breakdown of the task..."
                  value={formData.description} 
                  onChange={handleChange} 
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" className="form-control" value={formData.status} onChange={handleChange}>
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select name="priority" className="form-control" value={formData.priority} onChange={handleChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-danger" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
