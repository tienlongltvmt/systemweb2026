import { axiosBodyToAPI,axiosBodyToAPIAruze,deleteTokenAzureAPI } from '@services/axiosServices';
import {
    API_CHANGE_PASSWORD, API_FORGOT_PASSWORD, API_GET_ASSIGN_USER, API_GET_USER_INFO, API_LOGIN,API_GET_USER_INFO_AZURE,
    API_DELETE_DEVICE,
    API_DELETE_TOKEN,
    API_GET_USER_MENU,
    API_UPDATE_USER_AVATAR
} from '@types/apiEndPoint';

/** change pass */
export const changePasswordApi = (data) => {
    return axiosBodyToAPI('POST', API_CHANGE_PASSWORD, data);
};
export const getAssignUserApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_ASSIGN_USER, data);
};
export const getUserInfoApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_USER_INFO, data);
};
export const uploadAvatarApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_USER_AVATAR, data);
};
export const loginApi = (data) => {
    return axiosBodyToAPI('POST', API_LOGIN, data,true,true);
};
export const forgotPasswordApi = (data) => {
    return axiosBodyToAPI('POST', API_FORGOT_PASSWORD, data);
};
export const getUserInfoAruzeApi = (data) => {
    return axiosBodyToAPIAruze('POST', API_GET_USER_INFO_AZURE, data);
};

export const getUserMenuApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_USER_MENU, data);
};

export const logOutApi = (data) => {
    return axiosBodyToAPIAruze('POST', API_DELETE_DEVICE, data);
};
export const deleteTokenApi = (data) => {
    return deleteTokenAzureAPI( API_DELETE_TOKEN, data);
};

