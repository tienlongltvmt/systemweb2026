import { axiosFormDataBodyToAPI } from '@services/axiosServices';
import { API_UPLOAD_FILE, API_UPLOAD_FILE_APPROVE , API_UPLOAD_FILE_APPROVE_WF_PRIVATE, API_UPLOAD_FILE_PROJECT, API_UPLOAD_URL_IMAGE_CONTENT, } from '@types/apiEndPoint';
export const uploadFileApi = (data) => {
    return axiosFormDataBodyToAPI('POST', API_UPLOAD_FILE, data);
};

export const uploadFileApproveApi = (data) => {
    return axiosFormDataBodyToAPI('POST', API_UPLOAD_FILE_APPROVE, data);
};

export const uploadFileApproveWFPrivateApi = (data) => {
    return axiosFormDataBodyToAPI('POST', API_UPLOAD_FILE_APPROVE_WF_PRIVATE, data);
};

export const uploadProject = (data) => {
    return axiosFormDataBodyToAPI('POST', API_UPLOAD_FILE_PROJECT, data);
}

export const uploadFileToBlobAuze = (data) => {
    return axiosFormDataBodyToAPI('POST',API_UPLOAD_URL_IMAGE_CONTENT,data)
}