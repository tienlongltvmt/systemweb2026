import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_LIST_UNIT_CODE } from '@types/apiEndPoint';
export const getListUnitCodeApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_UNIT_CODE, data);
};