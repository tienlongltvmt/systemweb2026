import * as commonConstants from '@types/common';


export const fetchError = (error) => ({
    type: commonConstants.ERROR,
    payload: {
        error,
    },
});
export const fetchRefresh = (data) => ({
    type: commonConstants.REFRESH,
    payload: {
        data,
    },
});

export const actionCommonRequest = (params) =>({
    type: commonConstants.FETCH_COMMON_REQUEST,
    payload: {
        params,
    },
})
export const actionCommonRequestSuccess = (params) =>({
    type: commonConstants.FETCH_COMMON_REQUEST_SUCCESS,
    payload: {
        data:params,
    },
})
export const actionCommonRequestFailed = (error) =>({
    type: commonConstants.FETCH_COMMON_REQUEST_FAILED,
    payload: {
        error,
    },
})

export const actionCommonSearchRequest = (params) =>({
    type: commonConstants.FETCH_COMMON_SEARCH_REQUEST,
    payload: {
        params,
    },
})
export const actionCommonSearchRequestSuccess = (params) =>({
    type: commonConstants.FETCH_COMMON_SEARCH_REQUEST_SUCCESS,
    payload: {
        data:params,
    },
})
export const actionCommonSearchRequestFailed = (error) =>({
    type: commonConstants.FETCH_COMMON_SEARCH_REQUEST_FAILED,
    payload: {
        error,
    },
})

export const actionRestDataSearch = (params) =>({
    type: commonConstants.FETCH_RESET_DATA,
    payload: {
        params,
    },
})

export const  actionGetDataUser = (params) =>({
    type:commonConstants.FETCH_COMMON_GET_USER,
    payload: {
        params,
    },
})
export const  actionGetDataUserSuccess = (params) =>({
    type:commonConstants.FETCH_COMMON_GET_USER_SUCCESS,
    payload: {
       data:params,
    },
})
export const  actionGetDataUserFailed = (error) =>({
    type:commonConstants.FETCH_COMMON_GET_USER_FAILED,
    payload: {
        error,
    },
})
export const  actionGetDataDepartment = (params) =>({
    type:commonConstants.FETCH_COMMON_GET_DEPARTMENT,
    payload: {
        params,
    },
})
export const  actionGetDataDepartmentSuccess = (params) =>({
    type:commonConstants.FETCH_COMMON_GET_DEPARTMENT_SUCCESS,
    payload: {
       data:params,
    },
})
export const  actionGetDataDepartmentFailed = (error) =>({
    type:commonConstants.FETCH_COMMON_GET_DEPARTMENT_FAILED,
    payload: {
        error,
    },
})

export const actionResetDataCommon = (params) => ({
    type:commonConstants.FETCH_RESET_LIST_DATA_COMMOM,
    payload:{
        params
    }
})

export const actionGetDeatailProject = (params) => ({
    type:commonConstants.FETCH_GET_DETAIL_INFO_PROJECT,
    payload:{
        params
    }
})


export const actionGetDeatailProjectSuccess = (params) => ({
    type:commonConstants.FETCH_GET_DETAIL_INFO_PROJECT_SUCCESS,
    payload:{
        data:params
    }
})

export const actionGetDeatailProjectFailed = (error)=> ({
    type:commonConstants.FETCH_GET_DETAIL_INFO_PROJECT_FAILED,
    payload:{
        error
    }
})

export const actionCrudRequest = (params) => ({ 
    type:commonConstants.FETCH_REQUEST_CRUD_COMMON,
    payload:{
        params
    }
})

export const actionCrudRequestSuccess = (params) => ({ 
    type:commonConstants.FETCH_REQUEST_CRUD_COMMON_SUCCESS,
    payload:{
        data:params
    }
})

export const actionCrudRequestFailed = (error) => ({ 
    type:commonConstants.FETCH_REQUEST_CRUD_COMMON_FAILED,
    payload:{
        error
    }
})

export const actionResetCloneProject = (params) => ({
    type:commonConstants.FETCH_RESET_DATA_DETAIL_COMMON,
    payload:{
        params
    }
})

export const actionExpandCollapse = (params) => ({
    type:commonConstants.FETCH_STATUS_MENU_EXPAND_COLLAPSE_COMMON,
    payload:{
        params
    }
})