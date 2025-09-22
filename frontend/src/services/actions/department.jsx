import * as departmentTypes from '@types/department';
export const getListDepartment = (params, history) => ({
    type: departmentTypes.FETCH_GET_LIST_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const getListDepartmentSuccess = (params) => ({
    type: departmentTypes.FETCH_GET_LIST_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListDepartmentFailed = (error) => ({
    type: departmentTypes.FETCH_GET_LIST_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});
// Lấy phòng ban thực hiện theo nhom chuc nang
export const getListDepartmentByServiceId = (params, history) => ({
    type: departmentTypes.FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID,
    payload: {
        params,
    },
});
export const getListDepartmentByServiceIdSuccess = (params) => ({
    type: departmentTypes.FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListDepartmentByServiceIdFailed = (error) => ({
    type: departmentTypes.FETCH_GET_LIST_DEPARTMENT_BY_SERVICE_ID_FAILED,
    payload: {
        error,
    },
});
// Lấy phòng ban thực hiện
export const getAssignDepartmentInfo = (params, history) => ({
    type: departmentTypes.FETCH_GET_ASSIGN_DEPARTMENT_INFO,
    payload: {
        params,
    },
    history,
});

export const getAssignDepartmentInfoSuccess = (params) => ({
    type: departmentTypes.FETCH_GET_ASSIGN_DEPARTMENT_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getAssignDepartmentInfoFailed = (error) => ({
    type: departmentTypes.FETCH_GET_ASSIGN_DEPARTMENT_INFO_FAILED,
    payload: {
        error,
    },
});
// resetAssignDepartment
export const resetAssignDepartment = (params, history) => ({
    type: departmentTypes.FETCH_RESET_ASSIGN_DEPARTMENT_INFO,
    payload: {
        params,
    },
    history,
});

// người chủ trì phòng ban
export const getUserDepartment = (params, history) => ({
    type: departmentTypes.FETCH_GET_USER_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const getUserDepartmentSuccess = (params) => ({
    type: departmentTypes.FETCH_GET_USER_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getUserDepartmentFailed = (error) => ({
    type: departmentTypes.FETCH_GET_USER_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});

//ds cong viec nhan theo phong ban
export const getListReceivedWorkDepartment = (params, history) => ({
    type: departmentTypes.FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const getListReceivedWorkDepartmentSuccess = (params) => ({
    type: departmentTypes.FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListReceivedWorkDepartmentFailed = (error) => ({
    type: departmentTypes.FETCH_GET_LIST_RECEIVED_WORK_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});

//danh sach cong viec giao theo phong ban
export const getListCreatedWorkDepartment = (params, history) => ({
    type: departmentTypes.FETCH_GET_LIST_CREATED_WORK_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const getListCreatedWorkDepartmentSuccess = (params) => ({
    type: departmentTypes.FETCH_GET_LIST_CREATED_WORK_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListCreatedWorkDepartmentFailed = (error) => ({
    type: departmentTypes.FETCH_GET_LIST_CREATED_WORK_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});
// get danh sach deparment hien tai cua user
export const getConcurrentlyDepartment = (params, history) => ({
    type: departmentTypes.FETCH_GET_CONCURRENTLY_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const getConcurrentlyDepartmentSuccess = (params) => ({
    type: departmentTypes.FETCH_GET_CONCURRENTLY_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getConcurrentlyDepartmentFailed = (error) => ({
    type: departmentTypes.FETCH_GET_CONCURRENTLY_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});

// post danh sach deparment hien tai cua user
export const postConcurrentlyDepartment = (params, history) => ({
    type: departmentTypes.FETCH_POST_CONCURRENTLY_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const postConcurrentlyDepartmentSuccess = (params) => ({
    type: departmentTypes.FETCH_POST_CONCURRENTLY_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const postConcurrentlyDepartmentFailed = (error) => ({
    type: departmentTypes.FETCH_POST_CONCURRENTLY_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});

// resetUserDepartment
export const resetUserDepartment = (params, history) => ({
    type: departmentTypes.FETCH_RESET_RESET_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

//
export const getDocumentTypeListAction = (params) => ({
    type: departmentTypes.FETCH_DOCUMENT_TYPE_LIST,
    payload: {
        params,
    },
});

export const getDocumentTypeListSuccess = (params) => ({
    type: departmentTypes.FETCH_DOCUMENT_TYPE_LIST_SUCCESS,
    payload: {
        params,
    },
});

export const getDocumentTypeListFailed = (error) => ({
    type: departmentTypes.FETCH_DOCUMENT_TYPE_LIST_FAILED,
    payload: {
        error,
    },
});
