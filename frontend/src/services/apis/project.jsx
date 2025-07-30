import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_LIST_EMPLOYEE_IN_PROJECT, API_GET_LIST_PROJECT, API_GET_LIST_PROJECT_TASK, API_GET_LIST_PROJECT_CATEGORY,
         API_GET_LIST_PROJECT_TYPE, API_GET_LIST_PROJECT_USER, API_GET_LIST_PROJECT_DEPARTMENT, API_IMPORT_FILE_PROJECT,
         API_DELETE_PROJECT, } from '@types/apiEndPoint';
export const getListProjectApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_PROJECT, data);
};
export const getListEmployeeApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_EMPLOYEE_IN_PROJECT, data);
};

export const getListProjectTaskApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_PROJECT_TASK, data);
};

export const getListProjectCategoryApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_PROJECT_CATEGORY, data);
};

export const getListProjectTypeApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_PROJECT_TYPE, data);
};

export const getListProjectUserApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_PROJECT_USER, data);
};

export const getListProjectDepartmentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_PROJECT_DEPARTMENT, data);
};

export const importFileProjectApi = (data) => {
    return axiosBodyToAPI('POST', API_IMPORT_FILE_PROJECT, data);
};

export const deleteProjectApi = (data) => {
    return axiosBodyToAPI('POST', API_DELETE_PROJECT, data);
};