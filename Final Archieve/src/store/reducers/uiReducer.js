// UI Reducer - Manages UI state (form, filters, loading, errors)

import {
  OPEN_TASK_FORM,
  CLOSE_TASK_FORM,
  SET_FORM_MODE,
  SET_EDITING_TASK_ID,
  SET_FILTERS,
  CLEAR_FILTERS,
  SET_SEARCH,
  SET_LOADING,
  SET_ERROR,
  CLEAR_ERROR,
  SAVE_FORM_DATA,
  CLEAR_FORM_DATA
} from '../actions/uiActions';

import {
  FETCH_TASKS_REQUEST,
  FETCH_USERS_REQUEST,
  FETCH_PROJECTS_REQUEST,
  CREATE_TASK_REQUEST,
  UPDATE_TASK_REQUEST,
  DELETE_TASK_REQUEST,
  FETCH_TASKS_SUCCESS,
  FETCH_USERS_SUCCESS,
  FETCH_PROJECTS_SUCCESS,
  CREATE_TASK_SUCCESS,
  UPDATE_TASK_SUCCESS,
  DELETE_TASK_SUCCESS,
  FETCH_TASKS_FAILURE,
  FETCH_USERS_FAILURE,
  FETCH_PROJECTS_FAILURE,
  CREATE_TASK_FAILURE,
  UPDATE_TASK_FAILURE,
  DELETE_TASK_FAILURE
} from '../actions/taskActions';

const initialState = {
  taskForm: {
    isOpen: false,
    mode: 'create', // 'create' or 'edit'
    editingTaskId: null
  },
  filters: {
    project: null,
    assignee: null,
    status: 'all',
    taskType: 'all',
    search: ''
  },
  loading: {
    tasks: false,
    users: false,
    projects: false,
    taskForm: false
  },
  errors: {
    tasks: null,
    users: null,
    projects: null,
    taskForm: null
  },
  formData: null // For auto-save feature
};

export const uiReducer = (state = initialState, action) => {
  switch (action.type) {
    // Form Management
    case OPEN_TASK_FORM: {
      const { mode = 'create', taskId = null } = action.payload || {};
      return {
        ...state,
        taskForm: { isOpen: true, mode, editingTaskId: taskId },
        errors: { ...state.errors, taskForm: null }
      };
    }

    case CLOSE_TASK_FORM:
      return {
        ...state,
        taskForm: {
          isOpen: false,
          mode: 'create',
          editingTaskId: null
        }
      };

    case SET_FORM_MODE:
      return {
        ...state,
        taskForm: {
          ...state.taskForm,
          mode: action.payload
        }
      };

    case SET_EDITING_TASK_ID:
      return {
        ...state,
        taskForm: {
          ...state.taskForm,
          editingTaskId: action.payload,
          mode: action.payload ? 'edit' : 'create'
        }
      };

    // Filters
    case SET_FILTERS:
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload
        }
      };

    case CLEAR_FILTERS:
      return {
        ...state,
        filters: {
          project: null,
          assignee: null,
          status: 'all',
          taskType: 'all',
          search: ''
        }
      };

    case SET_SEARCH:
      return {
        ...state,
        filters: {
          ...state.filters,
          search: action.payload
        }
      };

    // Loading States
    case FETCH_TASKS_REQUEST:
      return {
        ...state,
        loading: { ...state.loading, tasks: true }
      };

    case FETCH_USERS_REQUEST:
      return {
        ...state,
        loading: { ...state.loading, users: true }
      };

    case FETCH_PROJECTS_REQUEST:
      return {
        ...state,
        loading: { ...state.loading, projects: true }
      };

    case CREATE_TASK_REQUEST:
    case UPDATE_TASK_REQUEST:
    case DELETE_TASK_REQUEST:
      return {
        ...state,
        loading: { ...state.loading, taskForm: true }
      };

    case SET_LOADING:
      return {
        ...state,
        loading: {
          ...state.loading,
          [action.payload.entityType]: action.payload.isLoading
        }
      };

    // Clear loading state on success
    case FETCH_TASKS_SUCCESS:
      return {
        ...state,
        loading: { ...state.loading, tasks: false },
        errors: { ...state.errors, tasks: null }
      };

    case FETCH_USERS_SUCCESS:
      return {
        ...state,
        loading: { ...state.loading, users: false },
        errors: { ...state.errors, users: null }
      };

    case FETCH_PROJECTS_SUCCESS:
      return {
        ...state,
        loading: { ...state.loading, projects: false },
        errors: { ...state.errors, projects: null }
      };

    case CREATE_TASK_SUCCESS:
    case UPDATE_TASK_SUCCESS:
    case DELETE_TASK_SUCCESS:
      return {
        ...state,
        loading: { ...state.loading, taskForm: false },
        errors: { ...state.errors, taskForm: null }
      };

    // Error Handling
    case FETCH_TASKS_FAILURE:
      return {
        ...state,
        loading: { ...state.loading, tasks: false },
        errors: { ...state.errors, tasks: action.payload }
      };

    case FETCH_USERS_FAILURE:
      return {
        ...state,
        loading: { ...state.loading, users: false },
        errors: { ...state.errors, users: action.payload }
      };

    case FETCH_PROJECTS_FAILURE:
      return {
        ...state,
        loading: { ...state.loading, projects: false },
        errors: { ...state.errors, projects: action.payload }
      };

    case CREATE_TASK_FAILURE:
    case UPDATE_TASK_FAILURE:
    case DELETE_TASK_FAILURE:
      return {
        ...state,
        loading: { ...state.loading, taskForm: false },
        errors: { ...state.errors, taskForm: action.payload?.error || 'Operation failed' }
      };

    case SET_ERROR:
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload.entityType]: action.payload.error
        }
      };

    case CLEAR_ERROR:
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload]: null
        }
      };

    // Form Auto-save
    case SAVE_FORM_DATA:
      return {
        ...state,
        formData: action.payload
      };

    case CLEAR_FORM_DATA:
      return {
        ...state,
        formData: null
      };

    default:
      return state;
  }
};
