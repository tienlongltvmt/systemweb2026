import { axiosBodyToAPI } from '@services/axiosServices';
import { API_APPROVE_SLA, API_CHANGE_DEADLINE_SLA, API_CREATE_SLA, API_INFO_SLA } from '@types/apiEndPoint';
export const createSLAApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_SLA, data);
};
export const infoSLAApi = (data) => {
    return axiosBodyToAPI('POST', API_INFO_SLA, data);
};
export const approveSLAApi = (data) => {
    return axiosBodyToAPI('POST', API_APPROVE_SLA, data);
};
export const changeDeadlineApi = (data) => { //change deadline
    return axiosBodyToAPI('POST', API_CHANGE_DEADLINE_SLA, data);
};