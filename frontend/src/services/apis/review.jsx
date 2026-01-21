import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_ACTION_SUBMIT,
    API_GET_DETAIL,
    API_ACTION_APPROVE, API_GET_DEPARTMENT_REPORT_SUMMARY, API_APPLY_DEPARTMENT_REPORTS,
} from '@services/types/apiEndPoint';

export const actionSubmitApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_SUBMIT, data);
};


export const getDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL, data);
};

export const actionApproveApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_APPROVE, data);
};

export const getDepartmentReportSummary = (data) => {
    return axiosBodyToAPI('POST', API_GET_DEPARTMENT_REPORT_SUMMARY, data);
};

export const applyDepartmentReports = (data) => {
    return axiosBodyToAPI('POST', API_APPLY_DEPARTMENT_REPORTS, data);
};
