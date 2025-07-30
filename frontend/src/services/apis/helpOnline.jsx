import { axiosBodyToAPI, sendQueryToAPI } from '@services/axiosServices';
import {  API_GET_MENU_HELP,API_GET_GET_CONTENT_HELP,API_SEARCH_MENU } from '@types/apiEndPoint';

export const getMenuHelp = (params) => {
    return axiosBodyToAPI('POST', `${API_GET_MENU_HELP}`, params);
}

export const getContentHelp = (params) => {
    const {id,login} = params;
    return sendQueryToAPI(`${API_GET_GET_CONTENT_HELP}/${id}?login=${login}`);
}

export const searchMenuByKeywork = (params) => {
    return axiosBodyToAPI('POST',`${API_SEARCH_MENU}`,params);
}