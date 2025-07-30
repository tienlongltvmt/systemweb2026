import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_LIST_FUN_CENTER } from '@types/apiEndPoint';
export const getListFundCenterApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_FUN_CENTER, data);
};