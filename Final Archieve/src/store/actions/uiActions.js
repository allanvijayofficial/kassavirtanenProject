// UI action creators
// Manage task form, filters, loading states, and errors

// Action Types
export const OPEN_TASK_FORM = 'OPEN_TASK_FORM';
export const CLOSE_TASK_FORM = 'CLOSE_TASK_FORM';
export const SET_FORM_MODE = 'SET_FORM_MODE';
export const SET_EDITING_TASK_ID = 'SET_EDITING_TASK_ID';

export const SET_FILTERS = 'SET_FILTERS';
export const CLEAR_FILTERS = 'CLEAR_FILTERS';
export const SET_SEARCH = 'SET_SEARCH';

export const SET_LOADING = 'SET_LOADING';
export const SET_ERROR = 'SET_ERROR';
export const CLEAR_ERROR = 'CLEAR_ERROR';

export const SAVE_FORM_DATA = 'SAVE_FORM_DATA';
export const CLEAR_FORM_DATA = 'CLEAR_FORM_DATA';

// Action Creators for Form Management
export const openTaskForm = (mode = 'create', taskId = null) => ({
  type: OPEN_TASK_FORM,
  payload: { mode, taskId }
});

export const closeTaskForm = () => ({
  type: CLOSE_TASK_FORM
});

export const setFormMode = (mode) => ({
  type: SET_FORM_MODE,
  payload: mode
});

export const setEditingTaskId = (taskId) => ({
  type: SET_EDITING_TASK_ID,
  payload: taskId
});

// Action Creators for Filters
export const setFilters = (filters) => ({
  type: SET_FILTERS,
  payload: filters
});

export const clearFilters = () => ({
  type: CLEAR_FILTERS
});

export const setSearch = (search) => ({
  type: SET_SEARCH,
  payload: search
});

// Action Creators for Loading States
export const setLoading = (entityType, isLoading) => ({
  type: SET_LOADING,
  payload: { entityType, isLoading }
});

// Action Creators for Errors
export const setError = (entityType, error) => ({
  type: SET_ERROR,
  payload: { entityType, error }
});

export const clearError = (entityType) => ({
  type: CLEAR_ERROR,
  payload: entityType
});

// Action Creators for Form Auto-save
export const saveFormData = (formData) => ({
  type: SAVE_FORM_DATA,
  payload: formData
});

export const clearFormData = () => ({
  type: CLEAR_FORM_DATA
});
