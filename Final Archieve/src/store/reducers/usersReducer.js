// Users Reducer - Manages normalized users state

import {
  FETCH_USERS_SUCCESS,
  FETCH_USERS_FAILURE
} from '../actions/taskActions';

const initialState = {
  byId: {},
  allIds: [],
  error: null
};

export const usersReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_USERS_SUCCESS: {
      const byId = {};
      const allIds = [];

      action.payload.forEach(user => {
        byId[user.id] = user;
        allIds.push(user.id);
      });

      return {
        ...state,
        byId,
        allIds,
        error: null
      };
    }

    case FETCH_USERS_FAILURE: {
      return {
        ...state,
        error: action.payload
      };
    }

    default:
      return state;
  }
};
