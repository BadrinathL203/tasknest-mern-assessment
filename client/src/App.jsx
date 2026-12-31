import { useEffect, useMemo, useState } from 'react';
import { taskApi } from './api.js';
import TaskCard from './components/TaskCard.jsx';
import TaskForm from './components/TaskForm.jsx';

const filters = [
  { value: 'all', label: 'Everything' },
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  async function loadTasks() {
    setPageError('');
    try {
      const data = await taskApi.list();
      setTasks(data.tasks);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadTasks(); }, []);

  const visibleTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesStatus = activeFilter === 'all' || task.status === activeFilter;
      const matchesText = !normalizedSearch || `${task.title} ${task.description}`.toLowerCase().includes(normalizedSearch);
      return matchesStatus && matchesText;
    });
  }, [tasks, activeFilter, search]);

  const counts = useMemo(() => ({
    total: tasks.length,
    active: tasks.filter((task) => task.status !== 'done').length,
    done: tasks.filter((task) => task.status === 'done').length,
  }), [tasks]);

  function openCreate() {
    setEditingTask(null);
    setFormError('');
    setFormOpen(true);
  }

  function openEdit(task) {
    setEditingTask(task);
    setFormError('');
    setFormOpen(true);
  }

  async function saveTask(payload) {
    setSaving(true);
    setFormError('');
    try {
      if (editingTask) {
        const data = await taskApi.update(editingTask._id, payload);
        setTasks((current) => current.map((task) => task._id === data.task._id ? data.task : task));
      } else {
        const data = await taskApi.create(payload);
        setTasks((current) => [data.task, ...current]);
      }
      setFormOpen(false);
      setEditingTask(null);
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id, status) {
    setPageError('');
    try {
      const data = await taskApi.update(id, { status });
      setTasks((current) => current.map((task) => task._id === id ? data.task : task));
    } catch (error) {
      setPageError(error.message);
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    setPageError('');
    try {
      await taskApi.remove(task._id);
      setTasks((current) => current.filter((item) => item._id !== task._id));
    } catch (error) {
      setPageError(error.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="TaskNest home">
          <span className="brand-mark">t<span>n</span></span>
          <span>tasknest</span>
        </a>
        <div className="topbar-note"><span className="online-dot" /> Your space, in good order</div>
        <div className="avatar" aria-label="Personal workspace">L</div>
      </header>

      <main id="home" className="main-content">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">MONDAY, YOUR WAY</p>
            <h1>Make room for <em>focus.</em></h1>
            <p className="welcome-subtitle">A clear view of what matters, one step at a time.</p>
          </div>
          <button className="button button-primary add-button" type="button" onClick={openCreate}>
            <span aria-hidden="true">＋</span> Add a task
          </button>
        </section>

        <section className="summary-grid" aria-label="Task summary">
          <article className="summary-card summary-total">
            <div className="summary-icon">▤</div>
            <p className="summary-label">All tasks</p>
            <div className="summary-value">{counts.total}<span> in your list</span></div>
          </article>
          <article className="summary-card summary-active">
            <div className="summary-icon">◷</div>
            <p className="summary-label">In motion</p>
            <div className="summary-value">{counts.active}<span> still to do</span></div>
          </article>
          <article className="summary-card summary-done">
            <div className="summary-icon">✓</div>
            <p className="summary-label">Completed</p>
            <div className="summary-value">{counts.done}<span> checked off</span></div>
          </article>
          <div className="quote-card">
            <span className="quote-mark">“</span>
            <p>Small steps every day add up to big change.</p>
            <span className="quote-author">A GENTLE REMINDER</span>
          </div>
        </section>

        <section className="tasks-section" aria-labelledby="tasks-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR WORKSPACE</p>
              <h2 id="tasks-heading">Your tasks <span className="task-count">{visibleTasks.length}</span></h2>
            </div>
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Search tasks</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your list" />
              {search && <button type="button" aria-label="Clear search" onClick={() => setSearch('')}>×</button>}
            </label>
          </div>

          <div className="filter-row" role="group" aria-label="Filter tasks by status">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={activeFilter === filter.value}
                className={`filter-chip ${activeFilter === filter.value ? 'filter-active' : ''}`}
                onClick={() => setActiveFilter(filter.value)}
              >{filter.label}</button>
            ))}
            <span className="filter-spacer" />
            <span className="sort-label">↕ Recently added</span>
          </div>

          {pageError && <div className="page-error" role="alert"><span>!</span>{pageError}<button type="button" onClick={loadTasks}>Try again</button></div>}
          {loading ? (
            <div className="loading-state"><span className="spinner" /> Loading your tasks…</div>
          ) : visibleTasks.length ? (
            <div className="task-list">
              {visibleTasks.map((task) => <TaskCard key={task._id} task={task} onEdit={openEdit} onDelete={deleteTask} onStatusChange={changeStatus} />)}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-illustration">✳</div>
              <h3>{search || activeFilter !== 'all' ? 'Nothing matches just yet' : 'A fresh page'}</h3>
              <p>{search || activeFilter !== 'all' ? 'Try another search or filter to find your task.' : 'Add the first task to give your day a little shape.'}</p>
              {!search && activeFilter === 'all' && <button className="button button-primary" type="button" onClick={openCreate}>Create your first task</button>}
            </div>
          )}
        </section>
        <footer className="footer"><span>Made for the work that matters.</span><span>TaskNest · MERN project</span></footer>
      </main>

      {formOpen && <TaskForm task={editingTask} onClose={() => setFormOpen(false)} onSave={saveTask} saving={saving} error={formError} />}
    </div>
  );
}
