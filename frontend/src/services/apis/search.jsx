import { axiosBodyToAPI, axiosFormDataBodyToAPI } from '@services/axiosServices';
import { API_REQUEST_REQUEST, API_REQUEST_REQUEST_NEW, API_SEARCH} from '@types/apiEndPoint';
import {modelSearch} from '@constants/defaultValue';

export const searchApi = (data) => {
    const {modelName,model } = data;
    const modelSearchTmp = model ? model : modelSearch[modelName];
    return axiosBodyToAPI('POST', API_SEARCH, {...data,model:modelSearchTmp});
};

export const searchStaffApi = (data) => {
    const params ={
        ...data,
        model:'res.users'
    };
    return axiosBodyToAPI('POST', API_SEARCH, params);
};

export const requestApi = (data) => {
    const {modelName,model } = data;
    const modelSearchTmp = model ? model : modelSearch[modelName];
    return axiosBodyToAPI('POST', API_REQUEST_REQUEST, {...data,model:modelSearchTmp});
};

export const requestNewApi = (data) => {
    const {modelName,model } = data;
    const modelSearchTmp = model ? model : modelSearch[modelName];
    return axiosBodyToAPI('POST', API_REQUEST_REQUEST_NEW, {...data,model:modelSearchTmp});
};
