import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_NEWS_DETAIL_DATA,
    API_GET_NEWS_RELATE_DETAIL_DATA,
} from '@services/types/apiEndPoint';

export const getNewsDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_NEWS_DETAIL_DATA, data);
};

export const getNewsRelateDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_NEWS_RELATE_DETAIL_DATA, data);
};
