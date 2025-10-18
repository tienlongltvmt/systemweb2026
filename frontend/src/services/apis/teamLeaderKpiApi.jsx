import { axiosBodyToAPI } from '@services/axiosServices';

export const API_END_POINT = process.env.URL_API;

// FETCH_LIST_KPI_DASHBOARD
export const fetchListKpiDashboardApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/get_list`, data);
};

// CREATE_KPI_DASHBOARD
export const createKpiDashboardApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/create_department_assign`, data);
};

// FETCH_LIST_EMPLOYEE_KPI
export const fetchListKpiEmployeeApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/get_employee_list_data`, data);
};

// get detail record
export const getDetailRecordApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/get_detail`, data);
};

// get list mainleft
export const getListMainLeftApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/get_master_data_kpi`, data);
};

// CREATE_KPI_ for employee
export const createKpiForEmployeeApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/assign_kpi`, data);
};

// update ratio
export const updateRatioApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/create_update_assign_ratio`, data);
};

// TẠO TRÌNH HỒ SƠ
export const createRecordForKpiLeadApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/create_request`, data);
};

export const detailRecordForKpiLeadApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/get_kpi_assign_data`, data);
};

// get employee assign detail
export const getEmployeeAssignDetailApi = (data) => {
    return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/kpi.assign.month.main/get_detail`, data);
};


