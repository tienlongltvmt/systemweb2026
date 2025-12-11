import * as kpiListTypes from '@types/kpiList';
import { CHECK_CREATE_KPI_ASSIGN, CREATE_NEW_VERSION_KPI_ASSIGN } from '@types/kpiList';

export const setAssignTypeAction = (payload) => ({
  type: kpiListTypes.SET_ASSIGN_TYPE,
  payload,
})
export const getKpiListAction = (params, unitType) => ({
    type: kpiListTypes.FETCH_KPI_LIST,
    payload: {
        params,
        unitType
    },
});
export const updateDetailAction = (params) => ({
  type: kpiListTypes.SET_DETAIL_DATA,
  payload: params,
});

export const getKpiListSuccess = (params) => ({
    type: kpiListTypes.FETCH_KPI_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getKpiListFailed = (error) => ({
    type: kpiListTypes.FETCH_KPI_LIST_FAILED,
    payload: {
        error,
    },
});


export const getUnitListAction = (params) => ({
    type: kpiListTypes.FETCH_UNIT_LIST,
    payload: {
        params,
    },
});
export const getUnitListSuccess = (params) => ({
    type: kpiListTypes.FETCH_UNIT_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getUnitListFailed = (error) => ({
    type: kpiListTypes.FETCH_UNIT_LIST_FAILED,
    payload: {
        error,
    },
});

export const exportExcelKpiAction = (params) => ({
    type: kpiListTypes.EXPORT_EXCEL,
    payload: {
        params,
    },
});
export const exportExcelKpiActionSuccess = (params) => ({
    type: kpiListTypes.EXPORT_EXCEL_SUCCESS,
    payload: {
        params,
    },
});
export const exportExcelKpiActionFailed = (error) => ({
    type: kpiListTypes.EXPORT_EXCEL_FAILED,
    payload: {
        error,
    },
});

//get detail
export const getDetailKpiAction = (params, callback) => ({
    type: kpiListTypes.GET_DETAIL_KPI,
    payload: {
        params,
        callback
    },
});
export const getDetailKpiActionSuccess = (params) => ({
    type: kpiListTypes.GET_DETAIL_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const getDetailKpiActionFailed = (error) => ({
    type: kpiListTypes.GET_DETAIL_KPI_FAILED,
    payload: {
        error,
    },
});
//clone
export const getCloneKpiAction = (params, callback) => ({
    type: kpiListTypes.GET_CLONE_KPI,
    payload: {
        params,
        callback
    },
});
export const getCloneKpiActionSuccess = (params) => ({
    type: kpiListTypes.GET_CLONE_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const getCloneKpiActionFailed = (error) => ({
    type: kpiListTypes.GET_CLONE_KPI_FAILED,
    payload: {
        error,
    },
});

//delete
export const deleteKpiAction = (params, callback) => ({
    type: kpiListTypes.DELETE_KPI,
    payload: {
        params,
        callback
    },
});

export const deleteKpiActionSuccess = (params) => ({
    type: kpiListTypes.DELETE_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const deleteKpiActionFailed = (error) => ({
    type: kpiListTypes.DELETE_KPI_FAILED,
    payload: {
        error,
    },
});

//danh sách kpi theo nhóm mục tiêu
export const getGroupKpiListAction = (params) => ({
    type: kpiListTypes.FETCH_GROUP_KPI_LIST,
    payload: {
        params,
    },
});
export const getGroupKpiListSuccess = (params) => ({
    type: kpiListTypes.FETCH_GROUP_KPI_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getGroupKpiListFailed = (error) => ({
    type: kpiListTypes.FETCH_GROUP_KPI_LIST_FAILED,
    payload: {
        error,
    },
});

//danh sách kpi theo nhóm mục tiêu
export const getMemberGroupKpiListAction = (params, type) => ({
    type: kpiListTypes.FETCH_MEMBER_GROUP_KPI_LIST,
    payload: {
        params,
        type
    },
});
export const getMemberGroupKpiListSuccess = (params) => ({
    type: kpiListTypes.FETCH_MEMBER_GROUP_KPI_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getMemberGroupKpiListFailed = (error) => ({
    type: kpiListTypes.FETCH_MEMBER_GROUP_KPI_LIST_FAILED,
    payload: {
        error,
    },
});


//tạo bảng giao
export const createAssignmentTableAction = (params, unitType, callback) => ({
    type: kpiListTypes.CREATE_ASSIGNMENT_TABLE,
    payload: {
        params,
        unitType,
        callback
    },
});
export const createAssignmentTableSuccess = (params) => ({
    type: kpiListTypes.CREATE_ASSIGNMENT_TABLE_SUCCESS,
    payload: {
        params,
    },
});
export const createAssignmentTableFailed = (error) => ({
    type: kpiListTypes.CREATE_ASSIGNMENT_TABLE_FAILED,
    payload: {
        error,
    },
});

//tạo chi tieu giao
export const createAssignedTargetsAction = (params, id, type, hook, callback) => ({
    type: kpiListTypes.CREATE_ASSIGNED_TARGETS,
    payload: {
        params,
        id,
        type,
        hook,
        callback
    },
});
export const createAssignedTargetsSuccess = (params) => ({
    type: kpiListTypes.CREATE_ASSIGNED_TARGETS_SUCCESS,
    payload: {
        params,
    },
});
export const createAssignedTargetsFailed = (error) => ({
    type: kpiListTypes.CREATE_ASSIGNED_TARGETS_FAILED,
    payload: {
        error,
    },
});

//detailKPI
export const detailKPIAction = (params, callback) => ({
    type: kpiListTypes.DETAIL_KPI,
    payload: {
        params,
        callback
    },
});
export const detailKPISuccess = (params) => ({
    type: kpiListTypes.DETAIL_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const detailKPIFailed = (error) => ({
    type: kpiListTypes.DETAIL_KPI_FAILED,
    payload: {
        error,
    },
});

//deleteAction
export const deleteKPIV1Action = (params, callback) => ({
    type: kpiListTypes.DELETE_V1_KPI,
    payload: {
        params,
        callback
    },
});
export const deleteKPIV1Success = (params) => ({
    type: kpiListTypes.DELETE_V1_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const deleteKPIV1Failed = (error) => ({
    type: kpiListTypes.DELETE_V1_KPI_FAILED,
    payload: {
        error,
    },
});

// submitProfiletAction
export const submitProfileAction = (params, callback) => ({
    type: kpiListTypes.SUBMIT_PROFILE_KPI,
    payload: {
        params,
        callback
    },
});
export const submitProfileSuccess = (params) => ({
    type: kpiListTypes.SUBMIT_PROFILE_KPI_SUCCESS,
    payload: {
        params,
    },
});
export const submitProfileFailed = (error) => ({
    type: kpiListTypes.SUBMIT_PROFILE_KPI_FAILED,
    payload: {
        error,
    },
});

export const checkCreateKpiAssign = (params, callback) => ({
    type: kpiListTypes.CHECK_CREATE_KPI_ASSIGN,
    payload: {
        params,
        callback,
    },
});
export const checkCreateKpiAssignSuccess = (params) => ({
    type: kpiListTypes.CHECK_CREATE_KPI_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const checkCreateKpiAssignFailed = (error) => ({
    type: kpiListTypes.CHECK_CREATE_KPI_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const createNewVersion = (params, callback) => ({
    type: kpiListTypes.CREATE_NEW_VERSION_KPI_ASSIGN,
    payload: {
        params,
        callback,
    },
});
export const createNewVersionSuccess = (params) => ({
    type: kpiListTypes.CREATE_NEW_VERSION_KPI_ASSIGN_SUCCESS,
    payload: {
        params,
    },
});
export const createNewVersionFailed = (error) => ({
    type: kpiListTypes.CREATE_NEW_VERSION_KPI_ASSIGN_FAILED,
    payload: {
        error,
    },
});

export const getKpiListYearlyPeriod = (params, callback) => ({
    type: kpiListTypes.KPI_LIST_GET_YEARLY_PERIOD,
    payload: {
        params,
        callback,
    },
});
export const getKpiListYearlyPeriodSuccess = (data) => ({
    type: kpiListTypes.KPI_LIST_GET_YEARLY_PERIOD_SUCCESS,
    payload: {
        data,
    },
});
export const getKpiListYearlyPeriodFailed = (error) => ({
    type: kpiListTypes.KPI_LIST_GET_YEARLY_PERIOD_FAILED,
    payload: {
        error,
    },
});

export const getKpiListMonthlyPeriod = (params, callback) => ({
    type: kpiListTypes.KPI_LIST_GET_MONTHLY_PERIOD,
    payload: {
        params,
        callback,
    },
});
export const getKpiListMonthlyPeriodSuccess = (data) => ({
    type: kpiListTypes.KPI_LIST_GET_MONTHLY_PERIOD_SUCCESS,
    payload: {
        data,
    },
});
export const getKpiListMonthlyPeriodFailed = (error) => ({
    type: kpiListTypes.KPI_LIST_GET_MONTHLY_PERIOD_FAILED,
    payload: {
        error,
    },
});




