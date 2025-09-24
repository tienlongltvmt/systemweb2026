import * as kpiListTypes from '@types/kpiList';


export const getKpiListAction = (params) => ({
    type: kpiListTypes.FETCH_KPI_LIST,
    payload: {
        params,
    },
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
export const getDetailKpiAction = (params) => ({
    type: kpiListTypes.GET_DETAIL_KPI,
    payload: {
        params,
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

