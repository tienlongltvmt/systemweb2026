import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_REQUEST_LIST,
    API_GET_EMPLOYEE_LIST,
    API_GET_KPI_EMPLOYEE_LIST,
    API_GET_REQUEST_ASSIGN_LIST,
    API_GET_REQUEST_ASSIGN_DETAIL,
    API_KPI_ACTION_CREATE, API_KPI_ACTION_UPDATE, API_KPI_ACTION_CONFIRM, API_DELETE_REQUEST_ASSIGN,
    API_GET_REPORT_PERIOD_LIST, API_CHECK_CREATE_REQUEST_ASSIGN, API_UPDATE_REQUEST_KPI, API_GET_WORK_REASSIGN,
    API_USER_FOR_ASSIGNMENT, API_GET_YEARLY_PERIOD_LIST, API_GET_MONTHLY_PERIOD_LIST,
    API_UPDATE_LATEST_KPI_EMPLOYEE, API_FORCE_UPDATE_LATEST_KPI_EMPLOYEE, API_GET_EMPLOYEE_WORK_DETAIL, API_GET_WORK_DETAIL_KPI,
} from '@services/types/apiEndPoint';

export const getRequestListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_LIST, data);
};

export const getEmployeeListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_LIST, data);
};

export const getKPIEmployeeListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_KPI_EMPLOYEE_LIST, data);
};

export const getRequestAssignListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_ASSIGN_LIST, data);
};

export const checkCreateRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_REQUEST_ASSIGN, data);
};

export const getReportPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REPORT_PERIOD_LIST, data);
};

export const getRequestAssignDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_ASSIGN_DETAIL, data);
};

export const createRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_KPI_ACTION_CREATE, data);
};

export const updateRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_KPI_ACTION_UPDATE, data);
};

export const confirmRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_KPI_ACTION_CONFIRM, data);
};

export const deleteRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_DELETE_REQUEST_ASSIGN, data);
};

export const updateRequestKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_REQUEST_KPI, data);
};

export const actionReassignApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_REASSIGN, data);
};

export const getUserForAssignmentApi = (data) => {
    return axiosBodyToAPI('POST', API_USER_FOR_ASSIGNMENT, data);
};

export const getYearlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_YEARLY_PERIOD_LIST, data);
};

export const getMonthlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_MONTHLY_PERIOD_LIST, data);
};

export const updateLatestKpiEmployeeApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_LATEST_KPI_EMPLOYEE, data);
};

export const forceUpdateLatestKpiEmployeeApi = (data) => {
    return axiosBodyToAPI('POST', API_FORCE_UPDATE_LATEST_KPI_EMPLOYEE, data);
};

export const getEmployeeWorkDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_WORK_DETAIL, data);
};

export const getWorkDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_DETAIL_KPI, data);
};
