import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_NEWS_LIST_DATA } from '@services/types/apiEndPoint';

export const getVideosListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_NEWS_LIST_DATA, data);
};
