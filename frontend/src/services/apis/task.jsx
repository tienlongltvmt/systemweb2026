import { axiosBodyToAPI } from '@services/axiosServices';
import { API_CREATE_TASK, API_GET_LIST_SUB_TASK, 
    API_GET_LIST_TASK, API_LIST_SUB_TASK_BY_REQUEST_ID
} from '@types/apiEndPoint';

export const createTaskApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_TASK, data);
};
export const listTaskApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_TASK, data);
};
export const listSubTaskTaskApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_SUB_TASK, data);
};
export const listSubTaskByRequestIdApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_SUB_TASK_BY_REQUEST_ID, data);
};