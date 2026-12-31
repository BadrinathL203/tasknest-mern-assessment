import { useEffect, useState } from 'react';

const blankTask = { title: '', description: '', priority: 'medium', dueDate: '' };

export default function TaskForm({ task, onClose, onSave, saving, error }) {
  const [form, setForm] = useState(blankTask);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description || '',
        priority: task.priority,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      });
    } else {
      setForm(blankTask);
    }
  }, [task]);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate || null,
    });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div>
            <p className="eyebrow">A LITTLE MORE CLARITY</p>
            <h2 id="task-modal-title">{task ? 'Edit task' : 'Add a task'}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close form">×</button>
        </div>

        <form onSubmit={handleSubmit} className="task-form">
          <label>
            Task name <span className="required-mark">*</span>
            <input
              autoFocus
              name="title"
              value={form.title}
              onChange={updateField}
              maxLength="100"
              placeholder="What needs your attention?"
              required
            />
            <small className="field-hint">{form.title.length}/100 characters</small>
          </label>
          <label>
            Notes
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              maxLength="500"
              rows="3"
              placeholder="Add a little context (optional)"
            />
          </label>
          <div className="form-row">
            <label>
              Priority
              <select name="priority" value={form.priority} onChange={updateField}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              Due date
              <input name="dueDate" type="date" value={form.dueDate} onChange={updateField} />
            </label>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button className="button button-quiet" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit" disabled={saving || !form.title.trim()}>
              {saving ? 'Saving…' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
