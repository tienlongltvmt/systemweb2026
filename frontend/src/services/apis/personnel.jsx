import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_DEFAULT_ASSIGN_USER, API_GET_LIST_PERSONNEL, API_LIST_ATTITUDE_RATING } from '@types/apiEndPoint';


export const getListPersonnelApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_PERSONNEL, data);
};
export const getListAttitudeRatingApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_ATTITUDE_RATING, data);
};

export const getDefaultAssignUserApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DEFAULT_ASSIGN_USER, data);
};
