import * as projectTypes from '@types/project';
export const getListProject = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT,
    payload: {
        params,
    },
    history,
});

export const getListProjectSuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListProjectFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_FAILED,
    payload: {
        error,
    },
});
// Lấy danh sách thành viên trong dự án
export const getListEmployee = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_EMPLOYEE,
    payload: {
        params,
    },
    history,
});

export const getListEmployeeSuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_EMPLOYEE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListEmployeeFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_EMPLOYEE_FAILED,
    payload: {
        error,
    },
});
// Lấy danh sách task trong dự án
export const getListProjectTask = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_TASK,
    payload: {
        params,
    },
    history,
});

export const getListProjectTaskSuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_TASK_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListProjectTaskFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_TASK_FAILED,
    payload: {
        error,
    },
});

//
export const getListProjectInfo = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_INFO,
    payload: {
        params,
    },
    history,
});

export const getListProjectInfoSuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListProjectInfoFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_INFO_FAILED,
    payload: {
        error,
    },
});
// reset project
export const resetProject = (params, history) => ({
    type: projectTypes.FETCH_RESET_PROJECT,
    payload: {
        params,
    },
    history,
});
//lấy danh sách danh mục dự án
export const getListProjectCategory = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_CATEGORY,
    payload: {
        params,
    },
    history,
});

export const getListProjectCategorySuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_CATEGORY_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListProjectCategoryFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_CATEGORY_FAILED,
    payload: {
        error,
    },
});

//lấy danh sách loại dự án
export const getListProjectType = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_TYPE,
    payload: {
        params,
    },
    history,
});

export const getListProjectTypeSuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_TYPE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListProjectTypeFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_TYPE_FAILED,
    payload: {
        error,
    },
});

//lấy danh sách giám đốc,quản lý dự án
export const getListProjectUser = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_USER,
    payload: {
        params,
    },
    history,
});

export const getListProjectUserSuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_USER_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListProjectUserFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_USER_FAILED,
    payload: {
        error,
    },
});

//lấy danh sách phòng ban dự án
export const getListProjectDepartment = (params, history) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_DEPARTMENT,
    payload: {
        params,
    },
    history,
});

export const getListProjectDepartmentSuccess = (params) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_DEPARTMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListProjectDepartmentFailed = (error) => ({
    type: projectTypes.FETCH_GET_LIST_PROJECT_DEPARTMENT_FAILED,
    payload: {
        error,
    },
});

//import file project
export const importFileProject = (params, history) => ({
    type: projectTypes.FETCH_IMPORT_FILE_PROJECT,
    payload: {
        params,
    },
    history,
});

export const importFileProjectSuccess = (params) => ({
    type: projectTypes.FETCH_IMPORT_FILE_PROJECT_SUCCESS,
    payload: {
        data: params,
    },
});

export const importFileProjectFailed = (error) => ({
    type: projectTypes.FETCH_IMPORT_FILE_PROJECT_FAILED,
    payload: {
        error,
    },
});
//xóa dự án
export const deleteProject = (params, history) => ({
    type: projectTypes.FETCH_DELETE_PROJECT,
    payload: {
        params,
    },
    history,
});

export const deleteProjectSuccess = (params) => ({
    type: projectTypes.FETCH_DELETE_PROJECT_SUCCESS,
    payload: {
        data: params,
    },
});

export const deleteProjectFailed = (error) => ({
    type: projectTypes.FETCH_DELETE_PROJECT_FAILED,
    payload: {
        error,
    },
});

export const resetSearchProject = (params, history) => ({
    type: projectTypes.FETCH_RESET_PROJECT_SEARCH,
    payload: {
        params,
    },
    history,
});