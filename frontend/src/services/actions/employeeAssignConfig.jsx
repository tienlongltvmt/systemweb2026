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

export const deleteEmployeeAssignAction = (params, callback) => ({
    type: employeeAssignConfigTypes.DELETE_EMPLOYEE_ASSIGN,
    payload: {
        params,
        callback,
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

