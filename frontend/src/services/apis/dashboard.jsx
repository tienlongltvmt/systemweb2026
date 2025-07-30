import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_LIST_WORK_CREATED, API_GET_AMOUNT_OF_WORK,API_GET_STATISTICAL_QUALITY_RATING_DETAIL,
    API_GET_LIST_EMPLOYEE, API_GET_LIST_RECEIVE_WORK, API_GET_WORK_STATISTICAL,
    API_GET_STATISTICAL_ATTITUDE_RATING_DETAIL,
    API_GET_STATISTICAL_PROCESS_RATING_DETAIL, API_GET_CONTACT_DIAGRAM
} from '@types/apiEndPoint';

export const getAmountOfWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_AMOUNT_OF_WORK, data);
};
export const getListReceiveWorkApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_RECEIVE_WORK, data);
};
export const getWorkStatisticalApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_STATISTICAL, data);
};
export const getListEmployeeApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_EMPLOYEE, data);
};
export const listWorkCreatedApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_WORK_CREATED, data);
};

export const getStatisticalQualityRatingApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_STATISTICAL_QUALITY_RATING_DETAIL, data);
};
export const getStatisticalAttitudeRatingApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_STATISTICAL_ATTITUDE_RATING_DETAIL, data);
};
export const getStatisticalProcessRatingApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_STATISTICAL_PROCESS_RATING_DETAIL, data);
};
export const getDataContactDiagramApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_CONTACT_DIAGRAM, data);
};