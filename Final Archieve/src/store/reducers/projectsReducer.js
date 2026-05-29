// Projects Reducer - Manages normalized projects state

import {
  FETCH_PROJECTS_SUCCESS,
  FETCH_PROJECTS_FAILURE
} from '../actions/taskActions';

const initialState = {
  byId: {},
  allIds: [],
  error: null
};

export const projectsReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_PROJECTS_SUCCESS: {
      const byId = {};
      const allIds = [];

      action.payload.forEach(project => {
        byId[project.id] = project;
        allIds.push(project.id);
      });

      return {
        ...state,
        byId,
        allIds,
        error: null
      };
    }

    case FETCH_PROJECTS_FAILURE: {
      return {
        ...state,
        error: action.payload
      };
    }

    default:
      return state;
  }
};
