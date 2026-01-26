import * as employeeAssignConfigTypes from '@types/employeeAssignConfig';

export const getEmployeeAssignListAction = (params) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_LIST,
    payload: {
        params,
    },
});
export const getEmployeeAssignListSuccess = (params) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getEmployeeAssignListFailed = (error) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_LIST_FAILED,
    payload: {
        error,
    },
});

export const getUnitListAction = (params) => ({
    type: employeeAssignConfigTypes.FETCH_UNIT_LIST_EMPLOYEE_ASSIGN,
    payload: {
        params,
    },
});
export const getUnitListSuccess = (params) => ({
    type: employeeAssignConfigTypes.FETCH_UNIT_LIST_EMPLOYEE_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const getUnitListFailed = (error) => ({
    type: employeeAssignConfigTypes.FETCH_UNIT_LIST_EMPLOYEE_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const deleteEmployeeAssignAction = (params, callback, customMessage) => ({
    type: employeeAssignConfigTypes.DELETE_EMPLOYEE_ASSIGN,
    payload: {
        params,
        callback,
        customMessage,
    },
});

export const deleteEmployeeAssignActionSuccess = (params) => ({
    type: employeeAssignConfigTypes.DELETE_EMPLOYEE_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const deleteEmployeeAssignActionFailed = (error) => ({
    type: employeeAssignConfigTypes.DELETE_EMPLOYEE_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const getEmployeeAssignDetailAction = (params) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_DETAIL,
    payload: {
        params,
    },
});

export const getEmployeeAssignDetailSuccess = (params) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_DETAIL_SUCCESS,
    payload: {
        params,
    },
});

export const getEmployeeAssignDetailFailed = (error) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_ASSIGN_DETAIL_FAILED,
    payload: {
        error,
    },
});

export const getEmployeeListDataAction = (params) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_LIST_DATA,
    payload: {
        params,
    },
});

export const getEmployeeListDataSuccess = (params) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_LIST_DATA_SUCCESS,
    payload: {
        params,
    },
});

export const getEmployeeListDataFailed = (error) => ({
    type: employeeAssignConfigTypes.FETCH_EMPLOYEE_LIST_DATA_FAILED,
    payload: {
        error,
    },
});

export const getKpiListAction = (params) => ({
    type: employeeAssignConfigTypes.FETCH_KPI_LIST,
    payload: {
        params,
    },
});

export const getKpiListSuccess = (params) => ({
    type: employeeAssignConfigTypes.FETCH_KPI_LIST_SUCCESS,
    payload: {
        params,
    },
});

export const getKpiListFailed = (error) => ({
    type: employeeAssignConfigTypes.FETCH_KPI_LIST_FAILED,
    payload: {
        error,
    },
});

export const createEmployeeAssignAction = (params, history, callback, skipDraftToast = false) => ({
    type: employeeAssignConfigTypes.CREATE_EMPLOYEE_ASSIGN,
    payload: {
        params,
        history,
        callback,
        skipDraftToast,
    },
});

export const createEmployeeAssignSuccess = (params) => ({
    type: employeeAssignConfigTypes.CREATE_EMPLOYEE_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});

export const createEmployeeAssignFailed = (error) => ({
    type: employeeAssignConfigTypes.CREATE_EMPLOYEE_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const updateEmployeeAssignAction = (params, history, callback, skipUpdateToast = false) => ({
    type: employeeAssignConfigTypes.UPDATE_EMPLOYEE_ASSIGN,
    payload: {
        params,
        history,
        callback,
        skipUpdateToast,
    },
});

export const updateEmployeeAssignSuccess = (params) => ({
    type: employeeAssignConfigTypes.UPDATE_EMPLOYEE_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});

export const updateEmployeeAssignFailed = (error) => ({
    type: employeeAssignConfigTypes.UPDATE_EMPLOYEE_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const confirmEmployeeAssignAction = (params, callback) => ({
    type: employeeAssignConfigTypes.CONFIRM_EMPLOYEE_ASSIGN,
    payload: {
        params,
        callback,
    },
});

export const confirmEmployeeAssignActionSuccess = (params) => ({
    type: employeeAssignConfigTypes.CONFIRM_EMPLOYEE_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});

export const confirmEmployeeAssignActionFailed = (error) => ({
    type: employeeAssignConfigTypes.CONFIRM_EMPLOYEE_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const getYearlyPeriodListAction = (params, callback) => ({
    type: employeeAssignConfigTypes.FETCH_YEARLY_PERIOD_LIST,
    payload: {
        params,
        callback,
    },
});

export const getYearlyPeriodListSuccess = (params) => ({
    type: employeeAssignConfigTypes.FETCH_YEARLY_PERIOD_LIST_SUCCESS,
    payload: {
        params,
    },
});

export const getYearlyPeriodListFailed = (error) => ({
    type: employeeAssignConfigTypes.FETCH_YEARLY_PERIOD_LIST_FAILED,
    payload: {
        error,
    },
});

export const getMonthlyPeriodListAction = (params, callback) => ({
    type: employeeAssignConfigTypes.FETCH_MONTHLY_PERIOD_LIST,
    payload: {
        params,
        callback,
    },
});

export const getMonthlyPeriodListSuccess = (params) => ({
    type: employeeAssignConfigTypes.FETCH_MONTHLY_PERIOD_LIST_SUCCESS,
    payload: {
        params,
    },
});

export const getMonthlyPeriodListFailed = (error) => ({
    type: employeeAssignConfigTypes.FETCH_MONTHLY_PERIOD_LIST_FAILED,
    payload: {
        error,
    },
});
