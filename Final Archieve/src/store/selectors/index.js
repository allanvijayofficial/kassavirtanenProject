// Redux Selectors with Reselect for memoization

import { createSelector } from 'reselect';

// ============ Base Selectors ============

const selectTasksEntity = (state) => state.entities.tasks;
const selectUsersEntity = (state) => state.entities.users;
const selectProjectsEntity = (state) => state.entities.projects;
const selectUI = (state) => state.ui;

// ============ Task Selectors ============

export const selectAllTaskIds = createSelector(
  [selectTasksEntity],
  (tasks) => tasks.allIds
);

export const selectTasksById = createSelector(
  [selectTasksEntity],
  (tasks) => tasks.byId
);

export const selectAllTasks = createSelector(
  [selectAllTaskIds, selectTasksById],
  (allIds, byId) => allIds.map(id => byId[id]).filter(Boolean)
);

export const selectTaskById = (taskId) =>
  createSelector(
    [selectTasksById],
    (byId) => byId[taskId]
  );

export const selectOptimisticUpdates = createSelector(
  [selectTasksEntity],
  (tasks) => tasks.optimisticUpdates
);

// ============ User Selectors ============

export const selectAllUserIds = createSelector(
  [selectUsersEntity],
  (users) => users.allIds
);

export const selectUsersById = createSelector(
  [selectUsersEntity],
  (users) => users.byId
);

export const selectAllUsers = createSelector(
  [selectAllUserIds, selectUsersById],
  (allIds, byId) => allIds.map(id => byId[id]).filter(Boolean)
);

export const selectUserById = (userId) =>
  createSelector(
    [selectUsersById],
    (byId) => byId[userId]
  );

// ============ Project Selectors ============

export const selectAllProjectIds = createSelector(
  [selectProjectsEntity],
  (projects) => projects.allIds
);

export const selectProjectsById = createSelector(
  [selectProjectsEntity],
  (projects) => projects.byId
);

export const selectAllProjects = createSelector(
  [selectAllProjectIds, selectProjectsById],
  (allIds, byId) => allIds.map(id => byId[id]).filter(Boolean)
);

export const selectProjectById = (projectId) =>
  createSelector(
    [selectProjectsById],
    (byId) => byId[projectId]
  );

// ============ UI Selectors ============

export const selectTaskFormState = createSelector(
  [selectUI],
  (ui) => ui.taskForm
);

export const selectIsTaskFormOpen = createSelector(
  [selectTaskFormState],
  (taskForm) => taskForm.isOpen
);

export const selectTaskFormMode = createSelector(
  [selectTaskFormState],
  (taskForm) => taskForm.mode
);

export const selectEditingTaskId = createSelector(
  [selectTaskFormState],
  (taskForm) => taskForm.editingTaskId
);

export const selectFilters = createSelector(
  [selectUI],
  (ui) => ui.filters
);

export const selectSearchTerm = createSelector(
  [selectFilters],
  (filters) => filters.search
);

export const selectLoading = createSelector(
  [selectUI],
  (ui) => ui.loading
);

export const selectErrors = createSelector(
  [selectUI],
  (ui) => ui.errors
);

export const selectFormData = createSelector(
  [selectUI],
  (ui) => ui.formData
);

// ============ Filtered Tasks Selectors ============

export const selectFilteredTasks = createSelector(
  [selectAllTasks, selectFilters],
  (tasks, filters) => {
    return tasks.filter(task => {
      // Filter by project
      if (filters.project && task.projectId !== filters.project) {
        return false;
      }

      // Filter by assignee
      if (filters.assignee && task.assigneeId !== filters.assignee) {
        return false;
      }

      // Filter by status
      if (filters.status !== 'all' && task.status !== filters.status) {
        return false;
      }

      // Filter by task type
      if (filters.taskType !== 'all' && task.taskType !== filters.taskType) {
        return false;
      }

      // Filter by search
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(searchLower);
        const matchesDescription = task.description &&
          task.description.toLowerCase().includes(searchLower);

        if (!matchesTitle && !matchesDescription) {
          return false;
        }
      }

      return true;
    });
  }
);

// ============ Derived Data Selectors ============

export const selectTasksWithAssignee = createSelector(
  [selectAllTasks, selectUsersById],
  (tasks, usersById) =>
    tasks.map(task => ({
      ...task,
      assignee: task.assigneeId ? usersById[task.assigneeId] : null
    }))
);

export const selectFilteredTasksWithAssignee = createSelector(
  [selectFilteredTasks, selectUsersById],
  (tasks, usersById) =>
    tasks.map(task => ({
      ...task,
      assignee: task.assigneeId ? usersById[task.assigneeId] : null
    }))
);

export const selectTaskStats = createSelector(
  [selectAllTasks],
  (tasks) => ({
    total: tasks.length,
    byStatus: {
      todo: tasks.filter(t => t.status === 'Todo').length,
      inProgress: tasks.filter(t => t.status === 'In Progress').length,
      completed: tasks.filter(t => t.status === 'Completed').length
    },
    byPriority: {
      low: tasks.filter(t => t.priority === 'Low').length,
      medium: tasks.filter(t => t.priority === 'Medium').length,
      high: tasks.filter(t => t.priority === 'High').length,
      critical: tasks.filter(t => t.priority === 'Critical').length
    }
  })
);

// ============ Combined State Selectors ============

export const selectDashboardState = createSelector(
  [selectFilteredTasksWithAssignee, selectAllUsers, selectAllProjects, selectLoading, selectErrors],
  (tasks, users, projects, loading, errors) => ({
    tasks,
    users,
    projects,
    loading,
    errors
  })
);
