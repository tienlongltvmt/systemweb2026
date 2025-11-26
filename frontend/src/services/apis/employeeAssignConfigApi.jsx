import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_EMPLOYEE_ASSIGN_LIST,
    API_DELETE_EMPLOYEE_ASSIGN,
    API_GET_UNIT_LIST,
    API_CHECK_CREATE_EMPLOYEE_ASSIGN,
} from '@services/types/apiEndPoint';

export const getEmployeeAssignListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_ASSIGN_LIST, data);
};

export const getListUnitApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_UNIT_LIST, data);
};

export const deleteEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_DELETE_EMPLOYEE_ASSIGN, data);
};

export const checkCreateEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_EMPLOYEE_ASSIGN, data);
};

