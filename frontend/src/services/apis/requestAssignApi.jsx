import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_REQUEST_LIST,
    API_GET_EMPLOYEE_LIST,
    API_GET_KPI_EMPLOYEE_LIST,
    API_GET_REQUEST_ASSIGN_LIST,
    API_CHECK_CREATE_OBJECTIVE_MONTH, API_GET_PERIOD_LIST, API_GET_REQUEST_ASSIGN_DETAIL,
    API_KPI_ACTION_CREATE, API_KPI_ACTION_UPDATE, API_KPI_ACTION_CONFIRM, API_DELETE_REQUEST_ASSIGN,
    API_GET_REPORT_PERIOD_LIST,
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

export const checkCreateObjectiveApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_OBJECTIVE_MONTH, data);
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
