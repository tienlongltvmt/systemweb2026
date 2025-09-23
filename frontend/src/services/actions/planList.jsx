import * as planListTypes from '@types/planList';


export const getPlanListAction = (params) => ({
    type: planListTypes.FETCH_PLAN_LIST,
    payload: {
        params,
    },
});
export const getPlanListSuccess = (params) => ({
    type: planListTypes.FETCH_PLAN_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getPlanListFailed = (error) => ({
    type: planListTypes.FETCH_PLAN_LIST_FAILED,
    payload: {
        error,
    },
});


export const getUnitListAction = (params) => ({
    type: planListTypes.FETCH_UNIT_LIST,
    payload: {
        params,
    },
});
export const getUnitListSuccess = (params) => ({
    type: planListTypes.FETCH_UNIT_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getUnitListFailed = (error) => ({
    type: planListTypes.FETCH_UNIT_LIST_FAILED,
    payload: {
        error,
    },
});

export const exportExcelPlanAction = (params) => ({
    type: planListTypes.EXPORT_EXCEL,
    payload: {
        params,
    },
});
export const exportExcelPlanActionSuccess = (params) => ({
    type: planListTypes.EXPORT_EXCEL_SUCCESS,
    payload: {
        params,
    },
});
export const exportExcelPlanActionFailed = (error) => ({
    type: planListTypes.EXPORT_EXCEL_FAILED,
    payload: {
        error,
    },
});

