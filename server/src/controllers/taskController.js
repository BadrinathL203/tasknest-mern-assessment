import mongoose from 'mongoose';
import Task from '../models/Task.js';

const editableFields = new Set(['title', 'description', 'status', 'priority', 'dueDate']);

function validateTaskFields(body, { creating = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Request body must be a JSON object.';
  }
  const keys = Object.keys(body);
  if (!keys.length) return 'Provide at least one task field to update.';
  const unsupported = keys.filter((key) => !editableFields.has(key));
  if (unsupported.length) return `Unsupported task field: ${unsupported.join(', ')}.`;
  if (creating && (typeof body.title !== 'string' || !body.title.trim())) {
    return 'A non-empty task title is required.';
  }
  if (body.title !== undefined && typeof body.title !== 'string') return 'Task title must be text.';
  if (body.description !== undefined && typeof body.description !== 'string') return 'Notes must be text.';
  if (body.status !== undefined && !['todo', 'in-progress', 'done'].includes(body.status)) {
    return 'Status must be todo, in-progress, or done.';
  }
  if (body.priority !== undefined && !['low', 'medium', 'high'].includes(body.priority)) {
    return 'Priority must be low, medium, or high.';
  }
  if (body.dueDate !== undefined && body.dueDate !== null) {
    const date = typeof body.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
      ? new Date(`${body.dueDate}T00:00:00.000Z`)
      : null;
    if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== body.dueDate) {
      return 'Due date must be a valid date or null.';
    }
  }
  return null;
}

function serializeValidationError(error) {
  const messages = Object.values(error.errors || {}).map((item) => item.message);
  return messages.join(' ') || 'Task data is invalid.';
}

export async function listTasks(req, res, next) {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }).lean();
    res.json({ tasks });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req, res, next) {
  const problem = validateTaskFields(req.body, { creating: true });
  if (problem) return res.status(400).json({ message: problem });

  try {
    const task = await Task.create(req.body);
    return res.status(201).json({ task });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: serializeValidationError(error) });
    }
    if (error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: `Invalid value for ${error.path}.` });
    }
    return next(error);
  }
}

export async function updateTask(req, res, next) {
  const problem = validateTaskFields(req.body);
  if (problem) return res.status(400).json({ message: problem });
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Task id is not valid.' });
  }

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    return res.json({ task });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: serializeValidationError(error) });
    }
    if (error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ message: `Invalid value for ${error.path}.` });
    }
    return next(error);
  }
}

export async function deleteTask(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Task id is not valid.' });
  }

  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    return res.json({ message: 'Task deleted.' });
  } catch (error) {
    return next(error);
  }
}
