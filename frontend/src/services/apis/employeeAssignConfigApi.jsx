import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_EMPLOYEE_ASSIGN_LIST,
    API_GET_EMPLOYEE_ASSIGN_DETAIL,
    API_GET_EMPLOYEE_LIST_DATA,
    API_GET_EMPLOYEE_ASSIGN_KPI_LIST,
    API_CREATE_EMPLOYEE_ASSIGN,
    API_UPDATE_EMPLOYEE_ASSIGN,
    API_DELETE_EMPLOYEE_ASSIGN,
    API_GET_UNIT_LIST,
    API_CHECK_CREATE_EMPLOYEE_ASSIGN,
    API_CONFIRM_EMPLOYEE_ASSIGN,
    API_GET_MONTHLY_PERIOD_LIST,
    API_GET_YEARLY_PERIOD_LIST, API_UPDATE_LATEST_EMPLOYEE_MONTH_MAIN, API_CHECK_BEFORE_CONFIRM,
} from '@services/types/apiEndPoint';

export const getEmployeeAssignListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_ASSIGN_LIST, data);
};

export const getEmployeeAssignDetailApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_ASSIGN_DETAIL, data);
};

export const getEmployeeListDataApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_LIST_DATA, data);
};

export const getKpiListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_EMPLOYEE_ASSIGN_KPI_LIST, data);
};

export const createEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_EMPLOYEE_ASSIGN, data);
};

export const updateEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_EMPLOYEE_ASSIGN, data);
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

export const confirmEmployeeAssignApi = (data) => {
    return axiosBodyToAPI('POST', API_CONFIRM_EMPLOYEE_ASSIGN, data);
};

export const checkBeforeConfirm = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_BEFORE_CONFIRM, data);
};

export const getYearlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_YEARLY_PERIOD_LIST, data);
};

export const getMonthlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_MONTHLY_PERIOD_LIST, data);
};

export const updateLatestEmployeeReportApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_LATEST_EMPLOYEE_MONTH_MAIN, data);
};

/**
 * Gọi API action_delete hoặc update_lastest_kpi_assign (sau check_before_confirm).
 * @param {Object} options
 * @param {'force_delete'|'upgrade_version'} options.action - Loại thao tác
 * @param {Object} options.login
 * @param {number} [options.record_id] - Bắt buộc khi action === 'force_delete'
 * @param {number} [options.id] - Bắt buộc khi action === 'upgrade_version'
 * @param {number} [options.lastest_kpi_assign_id] - Bắt buộc khi action === 'upgrade_version'
 */
export const executeConfirmAction = ({ action, login, record_id, id, lastest_kpi_assign_id }) => {
    if (action === 'force_delete') {
        return axiosBodyToAPI('POST', API_DELETE_EMPLOYEE_ASSIGN, {
            login,
            params: { record_id },
        });
    }
    if (action === 'upgrade_version') {
        return axiosBodyToAPI('POST', API_UPDATE_LATEST_EMPLOYEE_MONTH_MAIN, {
            login,
            id,
            params: { lastest_kpi_assign_id },
        });
    }
    return Promise.reject(new Error('Invalid action'));
};
