import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_REPORT_INFO} from '@types/apiEndPoint';

export const getReportBusinessInfoApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REPORT_INFO, data);
};