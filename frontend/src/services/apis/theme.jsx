import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_LIST_THEME, API_GET_LIST_THEME_GROUP_BY } from '@types/apiEndPoint';
export const getListThemeApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_THEME, data);
};
export const getListThemeGroupByApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_THEME_GROUP_BY, data);
};
export const getListSearchThemeGroupByApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_THEME_GROUP_BY, data);
};