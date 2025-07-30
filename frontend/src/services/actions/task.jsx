import * as taskTypes from '@types/task';
export const createTask = (params, history) => ({
    type: taskTypes.FETCH_CREATE_TASK,
    payload: {
        params,
    },
    history,
});

export const createTaskSuccess = (params) => ({
    type: taskTypes.FETCH_CREATE_TASK_SUCCESS,
    payload: {
        data: params,
    },
});

export const createTaskFailed = (error) => ({
    type: taskTypes.FETCH_CREATE_TASK_FAILED,
    payload: {
        error,
    },
});
// danh sách tác vụ
export const getListTask = (params, history) => ({
    type: taskTypes.FETCH_GET_LIST_TASK,
    payload: {
        params,
    },
    history,
});

export const getListTaskSuccess = (params) => ({
    type: taskTypes.FETCH_GET_LIST_TASK_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListTaskFailed = (error) => ({
    type: taskTypes.FETCH_GET_LIST_TASK_FAILED,
    payload: {
        error,
    },
});
// danh sách tác vụ task cha
export const getListSubTask = (params, history) => ({
    type: taskTypes.FETCH_GET_LIST_SUB_TASK,
    payload: {
        params,
    },
    history,
});

export const getListSubTaskSuccess = (params) => ({
    type: taskTypes.FETCH_GET_LIST_SUB_TASK_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListSubTaskFailed = (error) => ({
    type: taskTypes.FETCH_GET_LIST_SUB_TASK_FAILED,
    payload: {
        error,
    },
});

// danh sách tác vụ task cha theo id
export const getListSubTaskByRequestId = (params, history) => ({
    type: taskTypes.FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID,
    payload: {
        params,
    },
    history,
});

export const getListSubTaskByRequestIdSuccess = (params) => ({
    type: taskTypes.FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListSubTaskByRequestIdFailed = (error) => ({
    type: taskTypes.FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID_FAILED,
    payload: {
        error,
    },
});

export const resetTask = (params, history) => ({
    type: taskTypes.FETCH_RESET_TASK,
    payload: {
        params,
    },
    history,
});
