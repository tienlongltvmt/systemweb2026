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

export const checkCreateRequestAssign = (params, callback) => ({
    type: requestAssignTypes.CHECK_CREATE_REQUEST_ASSIGN,
    payload: {
        params,
        callback,
    },
});
export const checkCreateRequestAssignSuccess = (params) => ({
    type: requestAssignTypes.CHECK_CREATE_REQUEST_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const checkCreateRequestAssignFailed = (error) => ({
    type: requestAssignTypes.CHECK_CREATE_REQUEST_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const getRequestList = (params, callback) => ({
    type: requestAssignTypes.GET_REQUEST_LIST,
    payload: {
        params,
        callback,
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

export const updateRequestAssign = (params, callback) => ({
    type: requestAssignTypes.UPDATE_REQUEST_ASSIGN,
    payload: {
        params,
        callback,
    },
});
export const updateRequestAssignSuccess = (data) => ({
    type: requestAssignTypes.UPDATE_REQUEST_ASSIGN_SUCCESS,
    payload: {
        data,
    },
});
export const updateRequestAssignFailed = (error) => ({
    type: requestAssignTypes.UPDATE_REQUEST_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const getRequestAssignDetail = (params, callback) => ({
    type: requestAssignTypes.GET_REQUEST_ASSIGN_DETAIL,
    payload: {
        params,
        callback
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

export const resetRequestAssignDetail = () => ({
    type: requestAssignTypes.RESET_REQUEST_ASSIGN_DETAIL,
});

export const setRequestAssignState = (params) => ({
    type: requestAssignTypes.SET_REQUEST_ASSIGN_STATE,
    payload: {
        params,
    },
});

export const setRequestAssignStateSuccess = (params) => ({
    type: requestAssignTypes.SET_REQUEST_ASSIGN_STATE_SUCCESS,
    payload: {
        params,
    },
});

export const setRequestAssignStateFailed = (error) => ({
    type: requestAssignTypes.SET_REQUEST_ASSIGN_STATE_FAILED,
    payload: {
        error,
    },
});

export const updateTaskDialog = (params, callback) => ({
    type: requestAssignTypes.UPDATE_TASK_DIALOG,
    payload: {
        params,
        callback,
    },
});

export const updateTaskDialogSuccess = (params) => ({
    type: requestAssignTypes.UPDATE_TASK_DIALOG_SUCCESS,
    payload: {
        params,
    },
});

export const updateTaskDialogFailed = (error) => ({
    type: requestAssignTypes.UPDATE_TASK_DIALOG_FAILED,
    payload: {
        error,
    },
});

export const getYearlyPeriodList = (params, callback) => ({
    type: requestAssignTypes.GET_YEARLY_PERIOD_LIST,
    payload: {
        params,
        callback,
    },
});

export const updateLatestKpiEmployee = (params, callback) => ({
    type: requestAssignTypes.UPDATE_LATEST_KPI_EMPLOYEE,
    payload: {
        params,
        callback,
    },
});

export const forceUpdateLatestKpiEmployee = (params, callback) => ({
    type: requestAssignTypes.FORCE_UPDATE_LATEST_KPI_EMPLOYEE,
    payload: {
        params,
        callback,
    },
});
export const getYearlyPeriodListSuccess = (data) => ({
    type: requestAssignTypes.GET_YEARLY_PERIOD_LIST_SUCCESS,
    payload: {
        data,
    },
});
export const getYearlyPeriodListFailed = (error) => ({
    type: requestAssignTypes.GET_YEARLY_PERIOD_LIST_FAILED,
    payload: {
        error,
    },
});

export const getMonthlyPeriodList = (params, callback) => ({
    type: requestAssignTypes.GET_MONTHLY_PERIOD_LIST,
    payload: {
        params,
        callback,
    },
});
export const getMonthlyPeriodListSuccess = (data) => ({
    type: requestAssignTypes.GET_MONTHLY_PERIOD_LIST_SUCCESS,
    payload: {
        data,
    },
});
export const getMonthlyPeriodListFailed = (error) => ({
    type: requestAssignTypes.GET_MONTHLY_PERIOD_LIST_FAILED,
    payload: {
        error,
    },
});

export const getReportPeriodList = (params, callback) => ({
    type: requestAssignTypes.REQUEST_ASSIGN_GET_REPORT_PERIOD_LIST,
    payload: {
        params,
        callback,
    },
});
export const getReportPeriodListSuccess = (data) => ({
    type: requestAssignTypes.REQUEST_ASSIGN_GET_REPORT_PERIOD_LIST_SUCCESS,
    payload: {
        data,
    },
});
export const getReportPeriodListFailed = (error) => ({
    type: requestAssignTypes.REQUEST_ASSIGN_GET_REPORT_PERIOD_LIST_FAILED,
    payload: {
        error,
    },
});
export const updateLatestKpiEmployeeSuccess = (params) => ({
    type: requestAssignTypes.UPDATE_LATEST_KPI_EMPLOYEE_SUCCESS,
    payload: {
        params,
    },
});
export const updateLatestKpiEmployeeFailed = (error) => ({
    type: requestAssignTypes.UPDATE_LATEST_KPI_EMPLOYEE_FAILED,
    payload: {
        error,
    },
});

export const forceUpdateLatestKpiEmployeeSuccess = (params) => ({
    type: requestAssignTypes.FORCE_UPDATE_LATEST_KPI_EMPLOYEE_SUCCESS,
    payload: {
        params,
    },
});
export const forceUpdateLatestKpiEmployeeFailed = (error) => ({
    type: requestAssignTypes.FORCE_UPDATE_LATEST_KPI_EMPLOYEE_FAILED,
    payload: {
        error,
    },
});

export const getEmployeeWorkDetail = (params, callback) => ({
    type: requestAssignTypes.GET_EMPLOYEE_WORK_DETAIL,
    payload: {
        params,
        callback,
    },
});

export const getEmployeeWorkDetailSuccess = (data) => ({
    type: requestAssignTypes.GET_EMPLOYEE_WORK_DETAIL_SUCCESS,
    payload: {
        data,
    },
});

export const getEmployeeWorkDetailFailed = (error) => ({
    type: requestAssignTypes.GET_EMPLOYEE_WORK_DETAIL_FAILED,
    payload: {
        error,
    },
});

export const getWorkDetail = (params, callback) => ({
    type: requestAssignTypes.GET_WORK_DETAIL,
    payload: {
        params,
        callback,
    },
});

export const getWorkDetailSuccess = (data) => ({
    type: requestAssignTypes.GET_WORK_DETAIL_SUCCESS,
    payload: {
        data,
    },
});

export const getWorkDetailFailed = (error) => ({
    type: requestAssignTypes.GET_WORK_DETAIL_FAILED,
    payload: {
        error,
    },
});
