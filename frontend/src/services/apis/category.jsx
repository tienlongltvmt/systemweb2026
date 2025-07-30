import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_LIST_CATEGORY } from '@types/apiEndPoint';
export const getListCategoryApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_CATEGORY, data);
};