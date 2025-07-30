import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_DETAIL_SCHEDULE, 
    API_GET_LIST_SCHEDULE_REQUEST,
    API_GET_REQUEST_CATEGORY,
    API_UPDATE_SCHEDULE_REQUEST,
    API_UPLOAD_FILE_SCHEDLUE
} from '@types/apiEndPoint';

export const getListScheduleRequest = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_SCHEDULE_REQUEST, data);
};

export const getRequestCategory = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_CATEGORY, data);
};
  
export const getDetailScheduleApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL_SCHEDULE, data);
};

export const updateScheduleApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_SCHEDULE_REQUEST, data);
};

export const uploadFileScheduleApi = (data) => {
    return axiosBodyToAPI('POST', API_UPLOAD_FILE_SCHEDLUE, data);
};