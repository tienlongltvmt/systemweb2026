import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_ACTION_SUBMIT,
    API_GET_DETAIL
} from '@services/types/apiEndPoint';

export const actionSubmitApi = (data) => {
    return axiosBodyToAPI('POST', API_ACTION_SUBMIT, data);
};


export const getDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL, data);
};

