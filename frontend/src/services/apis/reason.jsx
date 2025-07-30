import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_LIST_REASON } from '@types/apiEndPoint';
export const getListReasonApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_REASON, data);
};