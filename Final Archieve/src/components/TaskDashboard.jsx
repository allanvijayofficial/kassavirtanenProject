// Main Dashboard Container Component

import React, { useEffect, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  fetchTasksRequest,
  fetchUsersRequest,
  fetchProjectsRequest,
  createTaskRequest,
  deleteTaskRequest,
  updateTaskRequest
} from '../store/actions/taskActions';
import {
  setFilters,
  openTaskForm,
  closeTaskForm
} from '../store/actions/uiActions';
import {
  selectFilteredTasksWithAssignee,
  selectIsTaskFormOpen,
  selectTaskFormMode,
  selectEditingTaskId,
  selectLoading,
  selectErrors,
  selectAllUsers,
  selectAllProjects,
  selectFilters,
  selectTasksById
} from '../store/selectors';
import TaskForm from './TaskForm';
import TaskList from './TaskList';
import FilterBar from './FilterBar';
import '../styles/TaskDashboard.css';

const TaskDashboard = () => {
  const dispatch = useDispatch();

  const tasks = useSelector(selectFilteredTasksWithAssignee);
  const isFormOpen = useSelector(selectIsTaskFormOpen);
  const formMode = useSelector(selectTaskFormMode);
  const editingTaskId = useSelector(selectEditingTaskId);
  const loading = useSelector(selectLoading);
  const errors = useSelector(selectErrors);
  const users = useSelector(selectAllUsers);
  const projects = useSelector(selectAllProjects);
  const filters = useSelector(selectFilters);
  const tasksById = useSelector(selectTasksById);
  const editingTask = useMemo(
    () => (editingTaskId ? tasksById[editingTaskId] : null),
    [editingTaskId, tasksById]
  );

  // Initial fetches — only once on mount
  useEffect(() => {
    dispatch(fetchUsersRequest());
    dispatch(fetchProjectsRequest());
  }, [dispatch]);

  // Refetch tasks whenever filters change (server-side filtering).
  // Client-side reselect filter also runs for instant UI feedback.
  useEffect(() => {
    dispatch(fetchTasksRequest(filters));
  }, [filters, dispatch]);

  const handleCreateTask = useCallback(() => {
    dispatch(openTaskForm('create'));
  }, [dispatch]);

  const handleEditTask = useCallback((taskId) => {
    dispatch(openTaskForm('edit', taskId));
  }, [dispatch]);

  const handleDeleteTask = useCallback((taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      dispatch(deleteTaskRequest(taskId));
    }
  }, [dispatch]);

  const handleCloseForm = useCallback(() => {
    dispatch(closeTaskForm());
  }, [dispatch]);

  const handleFormSubmit = useCallback((formData) => {
    if (formMode === 'create') {
      dispatch(createTaskRequest(formData));
    } else if (editingTaskId) {
      dispatch(updateTaskRequest(editingTaskId, formData));
    }
  }, [dispatch, formMode, editingTaskId]);

  const handleFilterChange = useCallback((newFilters) => {
    dispatch(setFilters(newFilters));
  }, [dispatch]);

  return (
    <div className="task-dashboard">
      <header className="dashboard-header">
        <h1>Task Management Dashboard</h1>
        <button
          className="create-task-btn"
          onClick={handleCreateTask}
          disabled={loading.taskForm}
        >
          + Create New Task
        </button>
      </header>

      {errors.tasks && (
        <div className="error-message">Error loading tasks: {errors.tasks}</div>
      )}
      {errors.taskForm && (
        <div className="error-message">{errors.taskForm}</div>
      )}

      <FilterBar
        filters={filters}
        users={users}
        projects={projects}
        onFilterChange={handleFilterChange}
      />

      <div className="dashboard-content">
        {loading.tasks && tasks.length === 0 ? (
          <div className="loading-state"><p>Loading tasks...</p></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks found. Create one to get started!</p>
            <button onClick={handleCreateTask}>Create First Task</button>
          </div>
        ) : (
          <TaskList
            tasks={tasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
          />
        )}
      </div>

      {isFormOpen && (
        <TaskForm
          mode={formMode}
          task={editingTask}
          users={users}
          projects={projects}
          onSubmit={handleFormSubmit}
          onClose={handleCloseForm}
          loading={loading.taskForm}
        />
      )}
    </div>
  );
};

export default TaskDashboard;
