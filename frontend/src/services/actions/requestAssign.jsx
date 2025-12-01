import * as requestAssignTypes from '@types/requestAssign';
import * as planListTypes from '@types/planList';
import { DELETE_ASSIGN, DELETE_REQUEST_ASSIGN } from '@types/requestAssign';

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

export const getRequestList = (params) => ({
    type: requestAssignTypes.GET_REQUEST_LIST,
    payload: {
        params,
    },
});
export const getRequestListSuccess = (data) => ({
    type: requestAssignTypes.GET_REQUEST_LIST_SUCCESS,
    payload: {
        data,
    },
});
export const getRequestListFailed = (error) => ({
    type: requestAssignTypes.GET_REQUEST_LIST_FAILED,
    payload: {
        error,
    },
});

export const createRequestAssign = (params, callback) => ({
    type: requestAssignTypes.CREATE_REQUEST_ASSIGN,
    payload: {
        params,
        callback,
    },
});
export const createRequestAssignSuccess = (data) => ({
    type: requestAssignTypes.CREATE_REQUEST_ASSIGN_SUCCESS,
    payload: {
        data,
    },
});
export const createRequestAssignFailed = (error) => ({
    type: requestAssignTypes.CREATE_REQUEST_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const getRequestAssignDetail = (params) => ({
    type: requestAssignTypes.GET_REQUEST_ASSIGN_DETAIL,
    payload: {
        params,
    },
});
export const getRequestAssignDetailSuccess = (data) => ({
    type: requestAssignTypes.GET_REQUEST_ASSIGN_DETAIL_SUCCESS,
    payload: {
        data,
    },
});
export const getRequestAssignDetailFailed = (error) => ({
    type: requestAssignTypes.GET_REQUEST_ASSIGN_DETAIL_FAILED,
    payload: {
        error,
    },
});

//DELETE
export const deleteRequestAssign = (params, callback) => ({
    type: requestAssignTypes.DELETE_REQUEST_ASSIGN,
    payload: {
        params,
        callback,
    },
});

export const deleteRequestAssignSuccess = (params) => ({
    type: requestAssignTypes.DELETE_REQUEST_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const deleteRequestAssignFailed = (error) => ({
    type: requestAssignTypes.DELETE_REQUEST_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const createReviewDetailAction = (params) => ({
    type: requestAssignTypes.CREATE_REVIEW_DETAIL,
    payload: {
        params,
    },
});

export const createReviewDetailSuccess = (params) => ({
    type: requestAssignTypes.CREATE_REVIEW_DETAIL_SUCCESS,
    payload: {
        params,
    },
});

export const createReviewDetailFailed = (error) => ({
    type: requestAssignTypes.CREATE_REVIEW_DETAIL_FAILED,
    payload: {
        error,
    },
});

export const updateReviewDetailAction = (params) => ({
    type: requestAssignTypes.UPDATE_REVIEW_DETAIL,
    payload: {
        params,
    },
});

export const updateReviewDetailSuccess = (params) => ({
    type: requestAssignTypes.UPDATE_REVIEW_DETAIL_SUCCESS,
    payload: {
        params,
    },
});

export const updateReviewDetailFailed = (error) => ({
    type: requestAssignTypes.UPDATE_REVIEW_DETAIL_FAILED,
    payload: {
        error,
    },
});

export const confirmRequestAssign = (params, callback) => ({
    type: requestAssignTypes.CONFIRM_REQUEST_ASSIGN,
    payload: {
        params,
        callback,
    },
});

export const confirmRequestAssignSuccess = (params) => ({
    type: requestAssignTypes.CONFIRM_REQUEST_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const confirmRequestAssignFailed = (error) => ({
    type: requestAssignTypes.CONFIRM_REQUEST_ASSIGN_FAILED,
    payload: {
        error,
    },
});
