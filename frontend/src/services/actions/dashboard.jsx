import * as dashboardTypes from '@types/dashboard';
// 
export const getAmountOfWork = (params, history) => ({
    type: dashboardTypes.FETCH_GET_AMOUNT_OF_WORK,
    payload: {
        params,
    },
    history,
});

export const getAmountOfWorkSuccess = (params) => ({
    type: dashboardTypes.FETCH_GET_AMOUNT_OF_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const getAmountOfWorkFailed = (error) => ({
    type: dashboardTypes.FETCH_GET_AMOUNT_OF_WORK_FAILED,
    payload: {
        error,
    },
});

// danh sách công việc giao
export const listWorkCreated = (params, history) => ({
    type: dashboardTypes.FETCH_LIST_WORK_CREATED,
    payload: {
        params,
    },
    history,
});

export const listWorkCreatedSuccess = (params) => ({
    type: dashboardTypes.FETCH_LIST_WORK_CREATED_SUCCESS,
    payload: {
        data: params,
    },
});

export const listWorkCreatedFailed = (error) => ({
    type: dashboardTypes.FETCH_LIST_WORK_CREATED_FAILED,
    payload: {
        error,
    },
});

// danh sách công việc nhận
export const getListReceiveWork = (params, history) => ({
    type: dashboardTypes.FETCH_GET_LIST_RECEIVE_WORK,
    payload: {
        params,
    },
    history,
});

export const getListReceiveWorkSuccess = (params) => ({
    type: dashboardTypes.FETCH_GET_LIST_RECEIVE_WORK_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListReceiveWorkFailed = (error) => ({
    type: dashboardTypes.FETCH_GET_LIST_RECEIVE_WORK_FAILED,
    payload: {
        error,
    },
});
// thông kê công việc
export const getWorkStatistical= (params, history) => ({
    type: dashboardTypes.FETCH_GET_WORK_STATISTICAL,
    payload: {
        params,
    },
    history,
});

export const getWorkStatisticalSuccess = (params) => ({
    type: dashboardTypes.FETCH_GET_WORK_STATISTICAL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getWorkStatisticalFailed = (error) => ({
    type: dashboardTypes.FETCH_GET_WORK_STATISTICAL_FAILED,
    payload: {
        error,
    },
});

export const getWorkDerpatmentSuccess = (params) => ({
    type: dashboardTypes.FETCH_GET_WORK_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getWorkDerpatmentFailed = (error) => ({
    type: dashboardTypes.FETCH_GET_WORK_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});
// danh sách nhân viên
export const getListEmployee= (params, history) => ({
    type: dashboardTypes.FETCH_GET_LIST_EMPLOYEE_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const getListEmployeeSuccess = (params) => ({
    type: dashboardTypes.FETCH_GET_LIST_EMPLOYEE_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListEmployeeFailed = (error) => ({
    type: dashboardTypes.FETCH_GET_LIST_EMPLOYEE_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});

// rating detail
export const getStatisticalQualityRating= (params, history) => ({
    type: dashboardTypes.FETCH_STATISTICAL_QUALITY_RATING_DETAIL,
    payload: {
        params,
    },
    history,
});

export const getStatisticalQualityRatingSuccess = (params) => ({
    type: dashboardTypes.FETCH_STATISTICAL_QUALITY_RATING_DETAIL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getStatisticalQualityRatingFailed = (error) => ({
    type: dashboardTypes.FETCH_STATISTICAL_QUALITY_RATING_DETAIL_FAILED,
    payload: {
        error,
    },
});

//
export const getStatisticalAttitudeRating= (params, history) => ({
    type: dashboardTypes.FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL,
    payload: {
        params,
    },
    history,
});

export const getStatisticalAttitudeRatingSuccess = (params) => ({
    type: dashboardTypes.FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getStatisticalAttitudeRatingFailed = (error) => ({
    type: dashboardTypes.FECTCH_STATISTICAL_ATTITUDE_RATING_DETAIL_FAILED,
    payload: {
        error,
    },
});

// rating process
export const getStatisticalProcessRating= (params, history) => ({
    type: dashboardTypes.FETCH_STATISTICAL_PROCESS_RATING_DETAIL,
    payload: {
        params,
    },
    history,
});

export const getStatisticalProcessRatingSuccess = (params) => ({
    type: dashboardTypes.FETCH_STATISTICAL_PROCESS_RATING_DETAIL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getStatisticalProcessRatingFailed = (error) => ({
    type: dashboardTypes.FETCH_STATISTICAL_PROCESS_RATING_DETAIL_FAILED,
    payload: {
        error,
    },
});