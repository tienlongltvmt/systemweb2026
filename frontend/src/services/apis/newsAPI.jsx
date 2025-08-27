import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_NEWS_HOMEPAGE_DATA, API_GET_SEARCH_NEWS } from '@services/types/apiEndPoint';

export const getNewsHomePageApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_NEWS_HOMEPAGE_DATA, data);
};

export const getDataSearchNewsApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_SEARCH_NEWS, data);
};
