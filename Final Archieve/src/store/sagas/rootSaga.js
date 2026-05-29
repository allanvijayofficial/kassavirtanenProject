// Root Saga - Combines all watchers

import { fork } from 'redux-saga/effects';
import {
  watchFetchTasks,
  watchFetchUsers,
  watchFetchProjects,
  watchCreateTask,
  watchUpdateTask,
  watchDeleteTask
} from './taskSagas';

export default function* rootSaga() {
  yield fork(watchFetchTasks);
  yield fork(watchFetchUsers);
  yield fork(watchFetchProjects);
  yield fork(watchCreateTask);
  yield fork(watchUpdateTask);
  yield fork(watchDeleteTask);
}
