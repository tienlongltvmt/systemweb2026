import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_KPI_LIST,
    API_GET_UNIT_LIST,
    API_EXPORT_EXCEL_KPI,
    API_GET_DETAIL_KPI_LIST,
    API_GET_DELETE_KPI_LIST,
    API_GET_GROUP_KPI_LIST,
    API_CREATE_ASSIGNMENT_TABLE,
    API_MEMBER_GROUP_KPI_LIST,
    API_CREATE_ASSIGNED_TARGET,
    API_UPDATE_ASSIGNED_TARGET,
    API_SUBMIT_ASSIGNED_TARGET,
    API_DETAIL_KPI,
    API_DELETE_KPI,
    API_DEPARTMENT_GROUP_KPI_LIST,
    API_GET_CLONE_KPI_LIST,
    API_SUBMIT_PROFILE_KPI,
    API_GET_DIVISION_ASSIGN_DETAIL,
    API_GET_DIVISION_ASSIGN_DATA_FOR_CREATE,
    API_CREATE_DIVISION_ASSIGN,
    API_UPDATE_DIVISION_ASSIGN,
    API_CHECK_CREATE_KPI_ASSIGN,
    API_GET_LIST_KPI,
    API_CREATE_ASSIGN,
    API_GET_ASSIGN_DETAIL,
    API_UPDATE_ASSIGN,
    API_ASINGN_CREATE_REQUEST,
    API_ASIGN_CREATE_NEW_VERSION,
    API_ASIGN_DELETE,
    API_GET_REQUEST_LIST,
    API_GET_EMPLOYEE_LIST,
    API_GET_KPI_EMPLOYEE_LIST,
    API_GET_REQUEST_ASSIGN_LIST,
    API_CHECK_CREATE_OBJECTIVE_MONTH, API_GET_PERIOD_LIST, API_GET_REQUEST_DETAIL, API_GET_REQUEST_ASSIGN_DETAIL,
    API_KPI_ACTION_CREATE, API_KPI_ACTION_UPDATE, API_KPI_ACTION_CONFIRM,
} from '@services/types/apiEndPoint';

export const getKpiListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_KPI_LIST, data);
};

export const getListUnitApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_UNIT_LIST, data);
};

export const exportExcelApi = (data) => {
    return axiosBodyToAPI('POST', API_EXPORT_EXCEL_KPI, data);
};

//detail target
export const getDetailKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL_KPI_LIST, data);
};

//clone target
export const getCloneKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_CLONE_KPI_LIST, data);
};

//DELETE TARGET
export const deleteKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DELETE_KPI_LIST, data);
};

export const getGroupKpiListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_GROUP_KPI_LIST, data);
};

export const createAssignmentTableApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_ASSIGNMENT_TABLE, data);
};
export const createAssignedTargetsApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_ASSIGNED_TARGET, data);
};
export const updateAssignedTargetsApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_ASSIGNED_TARGET, data);
};
export const submitAssignedTargetsApi = (data) => {
    return axiosBodyToAPI('POST', API_SUBMIT_ASSIGNED_TARGET, data);
};
export const getMemberGroupKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_MEMBER_GROUP_KPI_LIST, data);
};
export const getDepartmentGroupKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_DEPARTMENT_GROUP_KPI_LIST, data);
};

export const detailApi = (data) => {
    return axiosBodyToAPI('POST', API_DETAIL_KPI, data);
};

export const deleteApi = (data) => {
    return axiosBodyToAPI('POST', API_DELETE_KPI, data);
};
export const submitProfileApi = (data) => {
    return axiosBodyToAPI('POST', API_SUBMIT_PROFILE_KPI, data);
};

// division detail
export const getDivisionAssignDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DIVISION_ASSIGN_DETAIL, data);
};

// division data for create
export const getDivisionAssignDataForCreateApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DIVISION_ASSIGN_DATA_FOR_CREATE, data);
};

export const createDivisionAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_DIVISION_ASSIGN, data);
};

export const updateDivisionAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_DIVISION_ASSIGN, data);
};

// Check tạo case bảng giao
export const checkCreateKpiAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_KPI_ASSIGN, data);
};

// Danh sách KPI
export const getListKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_KPI, data);
};

// Tạo bảng giao
export const createAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_ASSIGN, data);
};

// Chi tiết bảng giao
export const getDetailAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_ASSIGN_DETAIL, data);
};

// Cập nhật bảng giao
export const updateAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_ASSIGN, data);
};

// Trình hiệu lực
export const createRequestApi = (data) => {
    return axiosBodyToAPI('POST', API_ASINGN_CREATE_REQUEST, data);
};


// Tạo version mới
export const createNewVersionApi = (data) => {
    return axiosBodyToAPI('POST', API_ASIGN_CREATE_NEW_VERSION, data);
};

// Xóa bảng giao
export const deleteAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_ASIGN_DELETE, data);
};

export const getRequestListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_LIST, data);
};

export const getEmployeeListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_LIST, data);
};

export const getKPIEmployeeListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_KPI_EMPLOYEE_LIST, data);
};

export const getRequestAssignListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_ASSIGN_LIST, data);
};

export const checkCreateObjectiveApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_OBJECTIVE_MONTH, data);
};

export const getPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_PERIOD_LIST, data);
};

export const getRequestAssignDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_REQUEST_ASSIGN_DETAIL, data);
};

export const createRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_KPI_ACTION_CREATE, data);
};

export const updateRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_KPI_ACTION_UPDATE, data);
};

export const confirmRequestAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_KPI_ACTION_CONFIRM, data);
};
