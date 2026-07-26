/**
 * -------------------------------------------------------
 * File: task.schema.ts
 *
 * Purpose:
 * Mongoose schema definition for Tasks.
 *
 * Responsibilities:
 * - Define task status, priority, and date limits
 * - Nest subtasks, dependencies, and discussion threads
 * - Index heavily queried fields like assignees and status
 * -------------------------------------------------------
 */
import mongoose, { Schema } from 'mongoose';
import { commonSchema } from './common.schema';

const taskSchema = new Schema({
    board: {
        type: Schema.Types.ObjectId,
        ref: 'Board',
    },
    project: {
        type: Schema.Types.ObjectId,
        ref: 'Project'
    },
    name: {
        type: String,
        required: [true, 'Task name is required'],
        trim: true,
        minlength: 2,
        maxlength: 200
    },
    description: {
        type: String,
        default: ''
    },
    status: {
        type: Schema.Types.String,
        enum: ['todo', 'in_progress', 'review', 'done'],
        default: 'todo'
    },
    priority: {
        type: Schema.Types.String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    dueDate: {
        type: Date
    },
    startDate: {
        type: Date
    },
    estimatedHours: {
        type: Number,
        default: 0
    },
    actualHours: {
        type: Number,
        default: 0
    },
    labels: [
        {
            type: Schema.Types.ObjectId,
            ref: 'Label'
        }
    ],
    assignees: [
        {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    ],
    reporter: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    /** Subtask checklist embedded directly on the task document */
    subtasks: [
        {
            name: String,
            completed: Boolean,
            assignedTo: {
                type: Schema.Types.ObjectId,
                ref: 'User'
            }
        }
    ],
    /** Task dependencies (blockers/predecessors) referencing other tasks by ID */
    dependencies: [
        {
            taskId: {
                type: Schema.Types.ObjectId,
                ref: 'Task'
            },
            dependencyType: {
                type: String,
                enum: ['blockers', 'predecessors'],
                default: 'blockers'
            }
        }
    ],
    attachments: [
        {
            filename: String,
            path: String,
            size: Number
        }
    ],
    comments: [
        {
            content: String,
            author: {
                type: Schema.Types.ObjectId,
                ref: 'User'
            },
            createdAt: Date,
            reactions: [{ emoji: String, count: Number }]
        }
    ],
    isCompleted: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
    /** 0-based position within the project+status column for Kanban reordering */
    order: { type: Number, default: 0 },
    /** Set when a task passes its dueDate without being completed; used for delay tracking */
    delayedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });

// Indexes for Kanban boards and search
taskSchema.index({ board: 1, status: 1 });
taskSchema.index({ project: 1, status: 1, order: 1 });
taskSchema.index({ name: 'text', description: 'text' });
taskSchema.index({ assignees: 1, dueDate: 1 });

export default mongoose.model('Task', taskSchema);
