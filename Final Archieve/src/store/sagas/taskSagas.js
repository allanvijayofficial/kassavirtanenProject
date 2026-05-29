// Task sagas for handling async operations with optimistic updates and retry logic

import { call, put, takeLatest, select, delay as sagaDelay, race, take } from 'redux-saga/effects';
import { mockApi } from '../../api/mockApi';
import { v4 as uuidv4 } from 'uuid';
import {
  FETCH_TASKS_REQUEST,
  fetchTasksSuccess,
  fetchTasksFailure,
  FETCH_USERS_REQUEST,
  fetchUsersSuccess,
  fetchUsersFailure,
  FETCH_PROJECTS_REQUEST,
  fetchProjectsSuccess,
  fetchProjectsFailure,
  CREATE_TASK_REQUEST,
  createTaskOptimistic,
  createTaskSuccess,
  createTaskFailure,
  UPDATE_TASK_REQUEST,
  updateTaskOptimistic,
  updateTaskSuccess,
  updateTaskFailure,
  DELETE_TASK_REQUEST,
  deleteTaskOptimistic,
  deleteTaskSuccess,
  deleteTaskFailure
} from '../actions/taskActions';

import {
  CLOSE_TASK_FORM,
  CLEAR_FORM_DATA
} from '../actions/uiActions';

// Retry helper with exponential backoff
function* retry(fn, args, attempts = 2, backoff = 200) {
  let error;
  for (let i = 0; i <= attempts; i += 1) {
    try {
      return yield call(fn, ...args);
    } catch (err) {
      error = err;
      if (i < attempts) {
        yield sagaDelay(backoff * Math.pow(2, i));
      }
    }
  }
  throw error;
}

// Fetch Tasks with filtering. Race against a new FETCH_TASKS_REQUEST so
// rapid filter changes cancel the in-flight request (also handled by takeLatest,
// but race makes the cancellation explicit even within a single iteration).
function* fetchTasksSaga({ payload = {} }) {
  // mockApi expects { projectId, assigneeId, status, taskType, search };
  // UI filter shape uses { project, assignee, ... } — translate here.
  const apiFilters = {
    projectId: payload.project || undefined,
    assigneeId: payload.assignee || undefined,
    status: payload.status,
    taskType: payload.taskType,
    search: payload.search
  };
  try {
    const { response } = yield race({
      response: call(retry, mockApi.fetchTasks, [apiFilters], 2, 300),
      cancel: take(FETCH_TASKS_REQUEST)
    });
    if (response) {
      yield put(fetchTasksSuccess(response.data));
    }
  } catch (error) {
    yield put(fetchTasksFailure(error.message));
  }
}

function* fetchUsersSaga() {
  try {
    const response = yield call(retry, mockApi.fetchUsers, [], 2, 200);
    yield put(fetchUsersSuccess(response.data));
  } catch (error) {
    yield put(fetchUsersFailure(error.message));
  }
}

function* fetchProjectsSaga() {
  try {
    const response = yield call(retry, mockApi.fetchProjects, [], 2, 200);
    yield put(fetchProjectsSuccess(response.data));
  } catch (error) {
    yield put(fetchProjectsFailure(error.message));
  }
}

function* createTaskSaga({ payload }) {
  const optimisticId = `optimistic_${uuidv4()}`;
  const optimisticTask = {
    ...payload,
    id: optimisticId,
    createdAt: new Date().toISOString(),
    status: payload.status || 'Todo',
    subtasks: payload.subtasks || [],
    _optimistic: true
  };

  yield put(createTaskOptimistic(optimisticTask));

  try {
    const response = yield call(retry, mockApi.createTask, [payload], 2, 300);
    yield put(createTaskSuccess(response.data, optimisticId));
    yield put({ type: CLOSE_TASK_FORM });
    yield put({ type: CLEAR_FORM_DATA });
  } catch (error) {
    yield put(createTaskFailure({ taskId: optimisticId, error: error.message }));
  }
}

function* updateTaskSaga({ payload }) {
  const { taskId, taskData } = payload;
  const state = yield select();
  const originalTask = state.entities.tasks.byId[taskId];

  if (!originalTask) {
    yield put(updateTaskFailure({ taskId, error: 'Task not found' }));
    return;
  }

  yield put(updateTaskOptimistic(taskId, taskData));

  try {
    const response = yield call(retry, mockApi.updateTask, [taskId, taskData], 2, 300);
    yield put(updateTaskSuccess(response.data));
    yield put({ type: CLOSE_TASK_FORM });
    yield put({ type: CLEAR_FORM_DATA });
  } catch (error) {
    yield put(updateTaskFailure({ taskId, error: error.message }));
  }
}

function* deleteTaskSaga({ payload: taskId }) {
  const state = yield select();
  const originalTask = state.entities.tasks.byId[taskId];

  if (!originalTask) {
    yield put(deleteTaskFailure({ taskId, error: 'Task not found' }));
    return;
  }

  yield put(deleteTaskOptimistic(taskId));

  try {
    yield call(retry, mockApi.deleteTask, [taskId], 2, 300);
    yield put(deleteTaskSuccess(taskId));
  } catch (error) {
    yield put(deleteTaskFailure({ taskId, error: error.message }));
  }
}

export function* watchFetchTasks() {
  yield takeLatest(FETCH_TASKS_REQUEST, fetchTasksSaga);
}

export function* watchFetchUsers() {
  yield takeLatest(FETCH_USERS_REQUEST, fetchUsersSaga);
}

export function* watchFetchProjects() {
  yield takeLatest(FETCH_PROJECTS_REQUEST, fetchProjectsSaga);
}

export function* watchCreateTask() {
  yield takeLatest(CREATE_TASK_REQUEST, createTaskSaga);
}

export function* watchUpdateTask() {
  yield takeLatest(UPDATE_TASK_REQUEST, updateTaskSaga);
}

export function* watchDeleteTask() {
  yield takeLatest(DELETE_TASK_REQUEST, deleteTaskSaga);
}
