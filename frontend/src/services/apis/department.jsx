import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_ASSIGN_DEPARTMENT_INFO,
    API_GET_LIST_DEPARTMENT,
    API_GET_USER_DEPARTMENT,
    API_GET_RECEIVED_WORK_DEPARTMENT,
    API_GET_CREATED_WORK_DEPARTMENT,
    API_GET_CONCURRENTLY_DEPARTMENT,
    API_POST_CONCURRENTLY_DEPARTMENT,
    API_GET_DOCUDMENT_TYPE_LIST,
    API_GET_USER_DEPARTMENT_2,
    API_DEPARTMENT_FOR_ASSIGNMENT,
    API_USER_FOR_ASSIGNMENT,
} from '@types/apiEndPoint';
export const getListDepartmentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_DEPARTMENT, data);
};
export const assignDepartmentInfoApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_ASSIGN_DEPARTMENT_INFO, data);
};
export const userDepartmentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_USER_DEPARTMENT, data);
};

export const userDepartment2Api = (data) => {
    return axiosBodyToAPI('POST', API_GET_USER_DEPARTMENT_2, data);
};

export const listReceivedWorkDepartmentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_RECEIVED_WORK_DEPARTMENT, data);
};

export const listCreatedWorkDepartmentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_CREATED_WORK_DEPARTMENT, data);
};
export const getConcurrentlyDepartmentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_CONCURRENTLY_DEPARTMENT, data);
};
export const postConcurrentlyDepartmentApi = (data) => {
    return axiosBodyToAPI('POST', API_POST_CONCURRENTLY_DEPARTMENT, data);
};

export const getDocumentTypeListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DOCUDMENT_TYPE_LIST, data);
};

export const departmentForAssignment = (data) => {
    return axiosBodyToAPI('POST', API_DEPARTMENT_FOR_ASSIGNMENT, data);
};

export const userForAssignment = (data) => {
    return axiosBodyToAPI('POST', API_USER_FOR_ASSIGNMENT, data);
};