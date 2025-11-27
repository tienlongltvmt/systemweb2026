import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_REPORT_PERIOD_LIST, API_GET_REPORT_LIST, API_DELETE_REPORT } from '@services/types/apiEndPoint';

const getReportPeriodListApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_REPORT_PERIOD_LIST, params);
};

const getReportListApi = (params) => {
    return axiosBodyToAPI('POST', API_GET_REPORT_LIST, params);
};

const deleteReportApi = (params) => {
    return axiosBodyToAPI('POST', API_DELETE_REPORT, params);
};

export { getReportPeriodListApi, getReportListApi, deleteReportApi };
