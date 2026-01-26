import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_EMPLOYEE_ASSIGN_LIST,
    API_GET_EMPLOYEE_ASSIGN_DETAIL,
    API_GET_EMPLOYEE_LIST_DATA,
    API_GET_EMPLOYEE_ASSIGN_KPI_LIST,
    API_CREATE_EMPLOYEE_ASSIGN,
    API_UPDATE_EMPLOYEE_ASSIGN,
    API_DELETE_EMPLOYEE_ASSIGN,
    API_GET_UNIT_LIST,
    API_CHECK_CREATE_EMPLOYEE_ASSIGN,
    API_CONFIRM_EMPLOYEE_ASSIGN,
    API_GET_MONTHLY_PERIOD_LIST,
    API_GET_YEARLY_PERIOD_LIST, API_UPDATE_LATEST_EMPLOYEE_MONTH_MAIN, API_CHECK_BEFORE_CONFIRM,
} from '@services/types/apiEndPoint';

export const getEmployeeAssignListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_ASSIGN_LIST, data);
};

export const getEmployeeAssignDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_ASSIGN_DETAIL, data);
};

export const getEmployeeListDataApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_LIST_DATA, data);
};

export const getKpiListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_ASSIGN_KPI_LIST, data);
};

export const createEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_EMPLOYEE_ASSIGN, data);
};

export const updateEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_EMPLOYEE_ASSIGN, data);
};

export const getListUnitApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_UNIT_LIST, data);
};

export const deleteEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_DELETE_EMPLOYEE_ASSIGN, data);
};

export const checkCreateEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_EMPLOYEE_ASSIGN, data);
};

export const confirmEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CONFIRM_EMPLOYEE_ASSIGN, data);
};

export const checkBeforeConfirm = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_BEFORE_CONFIRM, data);
};

export const getYearlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_YEARLY_PERIOD_LIST, data);
};

export const getMonthlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_MONTHLY_PERIOD_LIST, data);
};

export const updateLatestEmployeeReportApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_LATEST_EMPLOYEE_MONTH_MAIN, data);
};
