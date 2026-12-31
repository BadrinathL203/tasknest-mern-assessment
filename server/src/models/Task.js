import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required.'],
    trim: true,
    minlength: [1, 'Task title cannot be empty.'],
    maxlength: [100, 'Task title cannot exceed 100 characters.'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters.'],
    default: '',
  },
  status: {
    type: String,
    enum: { values: ['todo', 'in-progress', 'done'], message: 'Status must be todo, in-progress, or done.' },
    default: 'todo',
  },
  priority: {
    type: String,
    enum: { values: ['low', 'medium', 'high'], message: 'Priority must be low, medium, or high.' },
    default: 'medium',
  },
  dueDate: {
    type: Date,
    default: null,
  },
}, { timestamps: true });

taskSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Task', taskSchema);
