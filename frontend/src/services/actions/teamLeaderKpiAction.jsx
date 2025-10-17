import * as teamLeaderTypes from '@types/teamLeader';

//list 1
export const getKpiListDashboard = (params) => ({
    type: teamLeaderTypes.FETCH_LIST_KPI_DASHBOARD,
    payload: {
        params,
    },
});
export const getKpiListDashboardSuccess = (params) => ({
    type: teamLeaderTypes.FETCH_LIST_KPI_DASHBOARD_SUCCESS,
    payload: {
        params,
    },
});
export const getKpiListDashboardFailed = (error) => ({
    type: teamLeaderTypes.FETCH_LIST_KPI_DASHBOARD_FAILED,
    payload: {
        error,
    },
});

//create 2
export const createKpiListDashboard = (params) => ({
    type: teamLeaderTypes.CREATE_KPI_DASHBOARD,
    payload: {
        params,
    },
});
export const createKpiListDashboardSuccess = (params) => ({
    type: teamLeaderTypes.CREATE_KPI_DASHBOARD_SUCCESS,
    payload: {
        params,
    },
});
export const createKpiListDashboardFailed = (error) => ({
    type: teamLeaderTypes.CREATE_KPI_DASHBOARD_FAILED,
    payload: {
        error,
    },
});


//list employee
export const getKpiListEmployee = (params) => ({
    type: teamLeaderTypes.FETCH_LIST_EMPLOYEE_KPI,
    payload: {
        params,
    },
});
export const getKpiListEmployeeSuccess = (params) => ({
    type: teamLeaderTypes.FETCH_LIST_EMPLOYEE_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const getKpiListEmployeeFailed = (error) => ({
    type: teamLeaderTypes.FETCH_LIST_EMPLOYEE_KPI_FAILED,
    payload: {
        error,
    },
});


//getDetailKpiRecord
export const getDetailKpiRecord = (params) => ({
    type: teamLeaderTypes.GET_DETAIL_KPI_DASHBOARD,
    payload: {
        params,
    },
});
export const getDetailKpiRecordSuccess = (params) => ({
    type: teamLeaderTypes.GET_DETAIL_KPI_DASHBOARD_SUCCESS,
    payload: {
        params,
    },
});
export const getDetailKpiRecordFailed = (error) => ({
    type: teamLeaderTypes.GET_DETAIL_KPI_DASHBOARD_FAILED,
    payload: {
        error,
    },
});

//getListKpiMainLeft
export const getListKpiMainLeft = (params) => ({
    type: teamLeaderTypes.FETCH_LIST_KPI_MAINLEFT,
    payload: {
        params,
    },
});
export const getListKpiMainLeftSuccess = (params) => ({
    type: teamLeaderTypes.FETCH_LIST_KPI_MAINLEFT_SUCCESS,
    payload: {
        params,
    },
});
export const getListKpiMainLeftFailed = (error) => ({
    type: teamLeaderTypes.FETCH_LIST_KPI_MAINLEFT_FAILED,
    payload: {
        error,
    },
});

//createKpiForEmployee
export const createKpiForEmployee = (params, callback) => ({
    type: teamLeaderTypes.CREATE_KPI_FOR_EMPLOYEE,
    payload: {
        params,
        callback,
    },
});
export const createKpiForEmployeeSuccess = (params) => ({
    type: teamLeaderTypes.CREATE_KPI_FOR_EMPLOYEE_SUCCESS,
    payload: {
        params,
    },
});
export const createKpiForEmployeeFailed = (error) => ({
    type: teamLeaderTypes.CREATE_KPI_FOR_EMPLOYEE_FAILED,
    payload: {
        error,
    },
});

//UPDATE RATIO
export const updateRatioKpi = (params) => ({
    type: teamLeaderTypes.UPDATE_RATIO_KPI,
    payload: {
        params,
    },
});

// TẠO TRÌNH HỒ SƠ
export const createRecordForKpiLead = (params) => ({
    type: teamLeaderTypes.CREATE_RECORD_FOR_KPI,
    payload: {
        params,
    },
});
export const createRecordForKpiLeadSuccess = (params) => ({
    type: teamLeaderTypes.CREATE_RECORD_FOR_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const createRecordForKpiLeadFailed = (error) => ({
    type: teamLeaderTypes.CREATE_RECORD_FOR_KPI_FAILED,
    payload: {
        error,
    },
});


export const detailRecordForKpiLead = (params) => ({
    type: teamLeaderTypes.DETAIL_RECORD_FOR_KPI,
    payload: {
        params,
    },
});
export const detailRecordForKpiLeadSuccess = (params) => ({
    type: teamLeaderTypes.DETAIL_RECORD_FOR_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const detailRecordForKpiLeadFailed = (error) => ({
    type: teamLeaderTypes.DETAIL_RECORD_FOR_KPI_FAILED,
    payload: {
        error,
    },
});