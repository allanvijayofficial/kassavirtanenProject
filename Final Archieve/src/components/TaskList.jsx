// Task List Component - Kanban board view with task cards

import React, { useCallback, useMemo } from 'react';
import TaskCard from './TaskCard';
import '../styles/TaskList.css';

const TaskList = ({ tasks, onEdit, onDelete }) => {
  // Group tasks by status for Kanban view
  const tasksByStatus = useMemo(() => {
    const grouped = {
      'Todo': [],
      'In Progress': [],
      'Completed': []
    };

    tasks.forEach(task => {
      const status = task.status || 'Todo';
      if (grouped[status]) {
        grouped[status].push(task);
      }
    });

    return grouped;
  }, [tasks]);

  const handleEdit = useCallback((taskId) => {
    onEdit(taskId);
  }, [onEdit]);

  const handleDelete = useCallback((taskId) => {
    onDelete(taskId);
  }, [onDelete]);

  return (
    <div className="task-list">
      <div className="kanban-board">
        {Object.entries(tasksByStatus).map(([status, statusTasks]) => (
          <div key={status} className="kanban-column">
            <div className="column-header">
              <h3>{status}</h3>
              <span className="task-count">{statusTasks.length}</span>
            </div>
            <div className="tasks-container">
              {statusTasks.length === 0 ? (
                <div className="empty-column">
                  <p>No tasks</p>
                </div>
              ) : (
                statusTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskList;
