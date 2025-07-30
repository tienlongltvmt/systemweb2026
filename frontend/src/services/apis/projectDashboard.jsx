import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_ALL_DEPARTMENT, API_GET_ALL_DASHBOARD, API_GET_DATA_TABLE } from '@types/apiEndPoint';
export const getDepartmentAPI = (data) => {
    return axiosBodyToAPI('POST', API_GET_ALL_DEPARTMENT, data);
};
export const getDashboardAPI = (data) => {
    return axiosBodyToAPI('POST', API_GET_ALL_DASHBOARD, data);
};
export const getTableDashboardAPI = (data)=> {
    return axiosBodyToAPI('POST', API_GET_DATA_TABLE, data);
};
export const updateTableDashboardAPI = (data) => {
    return axiosBodyToAPI('POST', API_GET_DATA_TABLE, data);
};
