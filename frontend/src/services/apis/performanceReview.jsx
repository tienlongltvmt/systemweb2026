import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_PERFORMANCE_LIST,
    API_DELETE_PERFORMANCE,
    API_CHECK_CREATE_PERFORMANCE,
    API_GET_CHILD_DEPARTMENT,
    API_GET_DETAIL_PERFORMANCE,
    API_GET_PERSONAL_PERFORMANCE,
    API_GET_DEPARTMENT_REPORT_SUMMARY,
    API_APPLY_DEPARTMENT_REPORTS
} from '@services/types/apiEndPoint';

const getPerformanceListApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_PERFORMANCE_LIST, params);
};

const deletePerformanceApi = (params) => {
    return axiosBodyToAPI('POST', API_DELETE_PERFORMANCE, params);
};

const checkCreatePerformanceApi = (params) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_PERFORMANCE, params);
};

const getChildDepartmentApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_CHILD_DEPARTMENT, params);
};

const getDetailPerformanceApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL_PERFORMANCE, params);
}

const getPersonalPerformanceApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_PERSONAL_PERFORMANCE, params);
}

const getDepartmentReportSummaryApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_DEPARTMENT_REPORT_SUMMARY, params);
}

const applyDepartmentReportsApi = (params) => {
    return axiosBodyToAPI('POST', API_APPLY_DEPARTMENT_REPORTS, params);
}

export {
    getPerformanceListApi,
    deletePerformanceApi,
    checkCreatePerformanceApi,
    getChildDepartmentApi,
    getDetailPerformanceApi,
    getPersonalPerformanceApi,
    getDepartmentReportSummaryApi,
    applyDepartmentReportsApi
};
