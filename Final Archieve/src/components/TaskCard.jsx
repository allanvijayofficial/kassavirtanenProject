// Task Card Component - Individual task display in Kanban board

import React, { useCallback, useMemo } from 'react';
import '../styles/TaskCard.css';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const handleEdit = useCallback(() => {
    onEdit(task.id);
  }, [task.id, onEdit]);

  const handleDelete = useCallback(() => {
    onDelete(task.id);
  }, [task.id, onDelete]);

  const priorityClass = useMemo(() => {
    return `priority-${task.priority.toLowerCase()}`;
  }, [task.priority]);

  const typeClass = useMemo(() => {
    return `type-${task.taskType.toLowerCase()}`;
  }, [task.taskType]);

  const subtaskProgress = useMemo(() => {
    if (!task.subtasks || task.subtasks.length === 0) return null;
    const completed = task.subtasks.filter(st => st.completed).length;
    const total = task.subtasks.length;
    return { completed, total, percentage: (completed / total) * 100 };
  }, [task.subtasks]);

  const isOverdue = useMemo(() => {
    if (!task.dueDate) return false;
    return new Date(task.dueDate) < new Date() && task.status !== 'Completed';
  }, [task.dueDate, task.status]);

  return (
    <div className={`task-card ${task._deleted ? 'deleted' : ''}`}>
      <div className="card-header">
        <div className="badges">
          <span className={`type-badge ${typeClass}`}>
            {task.taskType}
          </span>
          <span className={`priority-badge ${priorityClass}`}>
            {task.priority}
          </span>
        </div>
      </div>

      <h4 className="task-title">{task.title}</h4>

      {task.description && (
        <p className="task-description">
          {task.description.substring(0, 100)}{task.description.length > 100 ? '...' : ''}
        </p>
      )}

      {/* Subtasks Progress */}
      {subtaskProgress && (
        <div className="subtasks-progress">
          <span className="progress-text">
            {subtaskProgress.completed}/{subtaskProgress.total} subtasks
          </span>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${subtaskProgress.percentage}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Due Date */}
      {task.dueDate && (
        <div className={`due-date ${isOverdue ? 'overdue' : ''}`}>
          📅 {new Date(task.dueDate).toLocaleDateString()}
        </div>
      )}

      {/* Assignee */}
      {task.assignee && (
        <div className="assignee">
          👤 {task.assignee.name}
        </div>
      )}

      {/* Task Type Specific Fields */}
      {task.taskType === 'Bug' && task.severity && (
        <div className="type-field">
          <span className="label">Severity:</span> {task.severity}
        </div>
      )}

      {task.taskType === 'Feature' && task.businessValue && (
        <div className="type-field">
          <span className="label">Value:</span> {task.businessValue.substring(0, 50)}...
        </div>
      )}

      {/* Card Actions */}
      <div className="card-actions">
        <button
          className="edit-btn"
          onClick={handleEdit}
          title="Edit task"
        >
          ✏️
        </button>
        <button
          className="delete-btn"
          onClick={handleDelete}
          title="Delete task"
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
