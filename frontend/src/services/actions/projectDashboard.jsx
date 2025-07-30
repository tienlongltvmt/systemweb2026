import * as projectDashboardTypes from '@types/projectDashboard';
export const getDepartment = (data) => ({
    type: projectDashboardTypes.FETCH_GET_ALL_DEPARTMENT,
    payload: {
        ...data
    },
});
export const getDepartmentSuccess = (data) => ({
    type: projectDashboardTypes.FETCH_GET_ALL_DEPARTMENT_SUCCESS,
    payload: {
        data,
    }
});
export const getDepartmentFailed = (error) => ({
    type: projectDashboardTypes.FETCH_GET_ALL_DEPARTMENT_FAILED,
    payload: {
        error,
    }
});
export const getDashboard = (data) => ({
    type: projectDashboardTypes.FETCH_SEARCH_DATA_DASHBOARD,
    payload: {
        ...data,
    }
});
export const getDashboardSuccess = (data) => ({
    type: projectDashboardTypes.FETCH_SEARCH_DATA_DASHBOARD_SUCCESS,
    payload: {
        data,
    }
});
export const getDashboardFailed = (error) => ({
    type: projectDashboardTypes.FETCH_SEARCH_DATA_DASHBOARD_FAILED,
    payload: {
        error,
    }
});
export const updateStatisticalTable = (data)=>({
    type: projectDashboardTypes.UPDATE_TABLE_PROJECT_DASHBOARD,
    payload: {
        ...data,
    }
});
export const updateStatisticalTableSuccess = (data)=>({
    type: projectDashboardTypes.UPDATE_TABLE_PROJECT_DASHBOARD_SUCCESS,
    payload: {
        ...data
    }
});
export const updateStatisticalTableFailed = (error)=>({
    type: projectDashboardTypes.UPDATE_TABLE_PROJECT_DASHBOARD_FAILED,
    payload: {
        error
    }
});
export const clearProjectDashboard = ()=>({
    type: projectDashboardTypes.RESET_STATE_PROJECT_DASHBOARD,
});