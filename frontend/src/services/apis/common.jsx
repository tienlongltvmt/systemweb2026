import { axiosBodyToAPI, axiosFormDataBodyToAPI } from '@services/axiosServices';
import { API_COMMON, API_GET_REQUEST_TYPE_CODE, API_REQUEST_CATEGORY_NEW } from '@types/apiEndPoint';

const commonApi = (params) => {
    const { data, key, method } = params;
    if (method === '') {
        return axiosBodyToAPI('POST', `${API_COMMON}/${key}`, data);
    }
    return axiosBodyToAPI('POST', `${API_COMMON}/${key}/${method}`, data);
};
const commonFormDataApi = (params) => {
    const { data, key, method } = params;
    if (method === '') {
        return axiosFormDataBodyToAPI('POST', `${API_COMMON}/${key}`, data);
    }
    return axiosFormDataBodyToAPI('POST', `${API_COMMON}/${key}/${method}`, data, 'blob');
};

const getRequestTypeCodeApi = (params) => {
    const {data} = params;
    return axiosBodyToAPI('POST', API_GET_REQUEST_TYPE_CODE, data);
};

export { commonApi, commonFormDataApi, getRequestTypeCodeApi };
