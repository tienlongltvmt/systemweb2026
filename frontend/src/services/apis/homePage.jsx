import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_REQUEST_HOT_NEWS,
    API_GET_REQUEST_CATEGORIES,
    API_GET_REQUEST_BIRTHDAY,
    API_GET_REQUEST_TASK
} from '@types/apiEndPoint';

/** change pass */
export const getHotNews = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_HOT_NEWS, data);
};

export const getDataCatogories = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_CATEGORIES, data);
};

export const getDataBirthday = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_BIRTHDAY, data);
};

export const getDataTask = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_TASK, data);
};





