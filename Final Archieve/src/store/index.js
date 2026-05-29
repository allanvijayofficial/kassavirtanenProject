// Redux store configuration with saga middleware

import { createStore, applyMiddleware, combineReducers, compose } from 'redux';
import createSagaMiddleware from 'redux-saga';
import { createLogger } from 'redux-logger';

// Import reducers
import { tasksReducer } from './reducers/tasksReducer';
import { uiReducer } from './reducers/uiReducer';
import { usersReducer } from './reducers/usersReducer';
import { projectsReducer } from './reducers/projectsReducer';

// Import root saga
import rootSaga from './sagas/rootSaga';

// Combine all reducers using normalized state structure
const rootReducer = combineReducers({
  entities: combineReducers({
    tasks: tasksReducer,
    users: usersReducer,
    projects: projectsReducer
  }),
  ui: uiReducer
});

// Create saga middleware
const sagaMiddleware = createSagaMiddleware();

// Configure Redux Logger
const logger = createLogger({
  collapsed: true,
  diff: true,
  duration: true,
  timestamp: true,
  level: 'info',
  logErrors: true,
  predicate: () => import.meta.env.DEV
});

// Configure Redux DevTools Extension
const composeEnhancers =
  typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
    ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__({
        trace: true,
        traceLimit: 25
      })
    : compose;

// Create and configure store
const store = createStore(
  rootReducer,
  composeEnhancers(
    applyMiddleware(
      sagaMiddleware,
      logger // Logger should be last middleware
    )
  )
);

// Run root saga
sagaMiddleware.run(rootSaga);

export default store;

// Expected state structure for reference:
/*
{
  entities: {
    tasks: {
      byId: {
        '1': { id: '1', title: 'Task 1', ... },
        '2': { id: '2', title: 'Task 2', ... }
      },
      allIds: ['1', '2']
    },
    users: {
      byId: { '1': { id: '1', name: 'John', ... } },
      allIds: ['1']
    },
    projects: {
      byId: { '1': { id: '1', name: 'Project', ... } },
      allIds: ['1']
    }
  },
  ui: {
    taskForm: {
      isOpen: false,
      mode: 'create', // 'create' | 'edit'
      taskId: null
    },
    filters: {
      projectId: null,
      assigneeId: null,
      status: 'all',
      taskType: 'all',
      search: ''
    },
    loading: {
      tasks: false,
      users: false,
      projects: false
    },
    errors: {
      tasks: null,
      users: null,
      projects: null,
      form: null
    }
  },
  optimistic: {
    pendingCreates: [], // Array of optimistic task objects
    pendingUpdates: {}, // { taskId: updates }
    pendingDeletes: []  // Array of task IDs being deleted
  }
}
*/
