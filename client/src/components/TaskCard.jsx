const statusLabels = {
  todo: 'To do',
  'in-progress': 'In progress',
  done: 'Done',
};

function formatDate(value) {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const nextStatus = task.status === 'done' ? 'todo' : task.status === 'todo' ? 'in-progress' : 'done';
  const dueDate = formatDate(task.dueDate);
  const isOverdue = task.dueDate && new Date(`${task.dueDate.slice(0, 10)}T23:59:59`) < new Date() && task.status !== 'done';

  return (
    <article className={`task-card ${task.status === 'done' ? 'task-card-done' : ''}`}>
      <button
        type="button"
        className={`task-check ${task.status === 'done' ? 'checked' : ''}`}
        onClick={() => onStatusChange(task._id, task.status === 'done' ? 'todo' : 'done')}
        aria-label={task.status === 'done' ? `Mark ${task.title} as to do` : `Mark ${task.title} as done`}
      >
        {task.status === 'done' ? '✓' : ''}
      </button>
      <div className="task-content">
        <div className="task-title-line">
          <h3>{task.title}</h3>
          <span className={`priority-pill priority-${task.priority}`}>{task.priority}</span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          <label className="status-select-wrap">
            <span className="sr-only">Status for {task.title}</span>
            <select className={`status-select status-${task.status}`} value={task.status} onChange={(event) => onStatusChange(task._id, event.target.value)}>
              {Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          {dueDate && <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>◷ {isOverdue ? 'Overdue · ' : ''}{dueDate}</span>}
        </div>
      </div>
      <div className="task-actions">
        <button className="icon-button small" type="button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`}>✎</button>
        <button className="icon-button small delete-action" type="button" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>⌫</button>
      </div>
    </article>
  );
}
