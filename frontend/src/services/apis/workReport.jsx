import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_REPORT_PERIOD_LIST,
    API_GET_REPORT_LIST,
    API_GET_REPORT_DETAIL,
    API_DELETE_REPORT,
    API_CHECK_CREATE_DEPARTMENT_REPORT,
    API_CHECK_CREATE_EMPLOYEE_REPORT,
    API_CREATE_REPORT,
    API_UPDATE_REPORT,
    API_APPROVE_REPORT,
    API_DENY_REPORT,
    API_CANCEL_REPORT, API_UPDATE_LATEST_EMPLOYEE_REPORT, API_SUBMIT_REPORT,
    API_GET_LASTEST_KPI_ASSIGN_TARGET,
    API_DOWNLOAD_WORK_REPORT,
} from '@services/types/apiEndPoint';

const getReportPeriodListApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_REPORT_PERIOD_LIST, params);
};

const getReportListApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_REPORT_LIST, params);
};

const getReportDetailApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_REPORT_DETAIL, params);
};

const deleteReportApi = (params) => {
    return axiosBodyToAPI('POST', API_DELETE_REPORT, params);
};

const checkCreateDepartmentReportApi = (params) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_DEPARTMENT_REPORT, params);
};

const checkCreateEmployeeReportApi = (params) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_EMPLOYEE_REPORT, params);
};

const updateLatestEmployeeReportApi = (params) => {
    return axiosBodyToAPI('POST', API_UPDATE_LATEST_EMPLOYEE_REPORT, params);
};

const createReportApi = (params) => {
    return axiosBodyToAPI('POST', API_CREATE_REPORT, params);
};

const updateReportApi = (params) => {
    return axiosBodyToAPI('POST', API_UPDATE_REPORT, params);
};

const approveReportApi = (params) => {
    return axiosBodyToAPI('POST', API_APPROVE_REPORT, params);
};

const submitReportApi = (params) => {
    return axiosBodyToAPI('POST', API_SUBMIT_REPORT, params);
};

const denyReportApi = (params) => {
    return axiosBodyToAPI('POST', API_DENY_REPORT, params);
};

const cancelReportApi = (params) => {
    return axiosBodyToAPI('POST', API_CANCEL_REPORT, params);
};

const getLastestKpiAssignTargetApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_LASTEST_KPI_ASSIGN_TARGET, params);
};

const downloadReportApi = (params) => {
    return axiosBodyToAPI('POST', API_DOWNLOAD_WORK_REPORT, params);
};

export {
    getReportPeriodListApi,
    getReportListApi,
    getReportDetailApi,
    deleteReportApi,
    checkCreateDepartmentReportApi,
    checkCreateEmployeeReportApi,
    createReportApi,
    updateReportApi,
    approveReportApi,
    denyReportApi,
    cancelReportApi,
    submitReportApi,
    updateLatestEmployeeReportApi,
    getLastestKpiAssignTargetApi,
    downloadReportApi,
};
