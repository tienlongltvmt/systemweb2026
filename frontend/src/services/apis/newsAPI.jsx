import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_NEWS_HOMEPAGE_DATA } from '@services/types/apiEndPoint';

export const getNewsHomePageApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_NEWS_HOMEPAGE_DATA, data);
};
