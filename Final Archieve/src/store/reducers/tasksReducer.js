// Tasks Reducer - Manages normalized task state with optimistic update tracking

import {
  FETCH_TASKS_SUCCESS,
  CREATE_TASK_OPTIMISTIC,
  CREATE_TASK_SUCCESS,
  CREATE_TASK_FAILURE,
  UPDATE_TASK_OPTIMISTIC,
  UPDATE_TASK_SUCCESS,
  UPDATE_TASK_FAILURE,
  DELETE_TASK_OPTIMISTIC,
  DELETE_TASK_SUCCESS,
  DELETE_TASK_FAILURE,
  ROLLBACK_OPTIMISTIC_UPDATE
} from '../actions/taskActions';

const initialState = {
  byId: {},
  allIds: [],
  // optimisticUpdates[id] = { type: 'create'|'update'|'delete', originalData }
  // Used to roll back state when a request fails.
  optimisticUpdates: {}
};

export const tasksReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_TASKS_SUCCESS: {
      const byId = {};
      const allIds = [];
      action.payload.forEach(task => {
        byId[task.id] = task;
        allIds.push(task.id);
      });
      return { ...state, byId, allIds };
    }

    case CREATE_TASK_OPTIMISTIC: {
      const task = action.payload;
      return {
        ...state,
        byId: { ...state.byId, [task.id]: task },
        allIds: [...state.allIds, task.id],
        optimisticUpdates: {
          ...state.optimisticUpdates,
          [task.id]: { type: 'create', originalData: null }
        }
      };
    }

    case CREATE_TASK_SUCCESS: {
      const { task, optimisticId } = action.payload;
      const byId = { ...state.byId };
      let allIds = state.allIds;
      const optimisticUpdates = { ...state.optimisticUpdates };

      if (optimisticId && optimisticId !== task.id) {
        delete byId[optimisticId];
        allIds = allIds.filter(id => id !== optimisticId);
        delete optimisticUpdates[optimisticId];
      } else if (optimisticId) {
        delete optimisticUpdates[optimisticId];
      }

      byId[task.id] = task;
      if (!allIds.includes(task.id)) allIds = [...allIds, task.id];

      return { ...state, byId, allIds, optimisticUpdates };
    }

    case CREATE_TASK_FAILURE: {
      const { taskId } = action.payload;
      if (!taskId) return state;
      const byId = { ...state.byId };
      delete byId[taskId];
      const allIds = state.allIds.filter(id => id !== taskId);
      const optimisticUpdates = { ...state.optimisticUpdates };
      delete optimisticUpdates[taskId];
      return { ...state, byId, allIds, optimisticUpdates };
    }

    case UPDATE_TASK_OPTIMISTIC: {
      const { taskId, taskData } = action.payload;
      const originalData = state.byId[taskId];
      return {
        ...state,
        byId: {
          ...state.byId,
          [taskId]: { ...state.byId[taskId], ...taskData }
        },
        optimisticUpdates: {
          ...state.optimisticUpdates,
          [taskId]: { type: 'update', originalData }
        }
      };
    }

    case UPDATE_TASK_SUCCESS: {
      const task = action.payload;
      const optimisticUpdates = { ...state.optimisticUpdates };
      delete optimisticUpdates[task.id];
      return {
        ...state,
        byId: { ...state.byId, [task.id]: task },
        optimisticUpdates
      };
    }

    case UPDATE_TASK_FAILURE: {
      const { taskId } = action.payload;
      const updateInfo = state.optimisticUpdates[taskId];
      if (!updateInfo || !updateInfo.originalData) return state;
      const optimisticUpdates = { ...state.optimisticUpdates };
      delete optimisticUpdates[taskId];
      return {
        ...state,
        byId: { ...state.byId, [taskId]: updateInfo.originalData },
        optimisticUpdates
      };
    }

    case DELETE_TASK_OPTIMISTIC: {
      const taskId = action.payload;
      const originalData = state.byId[taskId];
      return {
        ...state,
        byId: {
          ...state.byId,
          [taskId]: { ...state.byId[taskId], _deleted: true }
        },
        optimisticUpdates: {
          ...state.optimisticUpdates,
          [taskId]: { type: 'delete', originalData }
        }
      };
    }

    case DELETE_TASK_SUCCESS: {
      const taskId = action.payload;
      const byId = { ...state.byId };
      delete byId[taskId];
      const allIds = state.allIds.filter(id => id !== taskId);
      const optimisticUpdates = { ...state.optimisticUpdates };
      delete optimisticUpdates[taskId];
      return { ...state, byId, allIds, optimisticUpdates };
    }

    case DELETE_TASK_FAILURE: {
      const { taskId } = action.payload;
      const updateInfo = state.optimisticUpdates[taskId];
      if (!updateInfo) return state;
      const optimisticUpdates = { ...state.optimisticUpdates };
      delete optimisticUpdates[taskId];
      return {
        ...state,
        byId: { ...state.byId, [taskId]: updateInfo.originalData },
        optimisticUpdates
      };
    }

    case ROLLBACK_OPTIMISTIC_UPDATE: {
      const updateId = action.payload;
      const updateInfo = state.optimisticUpdates[updateId];
      if (!updateInfo || !updateInfo.originalData) return state;
      const optimisticUpdates = { ...state.optimisticUpdates };
      delete optimisticUpdates[updateId];
      return {
        ...state,
        byId: { ...state.byId, [updateId]: updateInfo.originalData },
        optimisticUpdates
      };
    }

    default:
      return state;
  }
};
