import * as requestAssignTypes from '@types/requestAssign';

export const getRequestAssignListAction = (params) => ({
    type: requestAssignTypes.FETCH_REQUEST_ASSIGN_LIST,
    payload: {
        params,
    },
});
export const getRequestAssignListSuccess = (params) => ({
    type: requestAssignTypes.FETCH_REQUEST_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const getRequestAssignListFailed = (error) => ({
    type: requestAssignTypes.FETCH_REQUEST_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const checkCreateObjective = (params, callback) => ({
    type: requestAssignTypes.CHECK_CREATE_OBJECTIVE,
    payload: {
        params,
        callback,
    },
});
export const checkCreateObjectiveSuccess = (params) => ({
    type: requestAssignTypes.CHECK_CREATE_OBJECTIVE_SUCCESS,
    payload: {
        params,
    },
});
export const checkCreateObjectiveFailed = (error) => ({
    type: requestAssignTypes.CHECK_CREATE_OBJECTIVE_FAILED,
    payload: {
        error,
    },
});
