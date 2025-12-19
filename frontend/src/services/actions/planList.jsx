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

//get detail
export const getDetailPlanAction = (params) => ({
    type: planListTypes.GET_DETAIL_PLAN,
    payload: {
        params,
    },
});
export const getDetailPlanActionSuccess = (params) => ({
    type: planListTypes.GET_DETAIL_PLAN_SUCCESS,
    payload: {
        params,
    },
});
export const getDetailPlanActionFailed = (error) => ({
    type: planListTypes.GET_DETAIL_PLAN_FAILED,
    payload: {
        error,
    },
});

//delete
export const deletePlanAction = (params, callback) => ({
    type: planListTypes.DELETE_PLAN,
    payload: {
        params,
        callback,
    },
});

export const deletePlanActionSuccess = (params) => ({
    type: planListTypes.DELETE_PLAN_SUCCESS,
    payload: {
        params,
    },
});
export const deletePlanActionFailed = (error) => ({
    type: planListTypes.DELETE_PLAN_FAILED,
    payload: {
        error,
    },
});

// Chi tiết mục tiêu trong tháng
export const getObjectiveMonthItemDetail = (params) => ({
    type: planListTypes.GET_OBJECTIVE_MONTH_ITEM_DETAIL,
    payload: {
        params,
    },
});
export const getObjectiveMonthItemDetailSuccess = (params) => ({
    type: planListTypes.GET_OBJECTIVE_MONTH_ITEM_DETAIL_SUCCESS,
    payload: {
        params,
    },
});
export const getObjectiveMonthItemDetailFailed = (error) => ({
    type: planListTypes.GET_OBJECTIVE_MONTH_ITEM_DETAIL_FAILED,
    payload: {
        error,
    },
});

// Chi tiết công việc
export const getObjectiveWorkItemDetail = (params) => ({
    type: planListTypes.GET_OBJECTIVE_WORK_ITEM_DETAIL,
    payload: {
        params,
    },
});
export const getObjectiveWorkItemDetailSuccess = (params) => ({
    type: planListTypes.GET_OBJECTIVE_WORK_ITEM_DETAIL_SUCCESS,
    payload: {
        params,
    },
});
export const getObjectiveWorkItemDetailFailed = (error) => ({
    type: planListTypes.GET_OBJECTIVE_WORK_ITEM_DETAIL_FAILED,
    payload: {
        error,
    },
});

export const addPlanAction = (params) => ({
    type: planListTypes.ADD_PLAN,
    payload: {
        params,
    },
});
export const addPlanActionSuccess = (params) => ({
    type: planListTypes.ADD_PLAN_SUCCESS,
    payload: {
        params,
    },
});

export const addPlanActionFailed = (error) => ({
    type: planListTypes.ADD_PLAN_FAILED,
    payload: {
        error,
    },
});

//TREE
export const treeListPlanAction = (params) => ({
    type: planListTypes.TREE_LIST_PLAN,
    payload: {
        params,
    },
});

export const treeListPlanActionSuccess = (params) => ({
    type: planListTypes.TREE_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const treeListPlanActionFailed = (error) => ({
    type: planListTypes.TREE_LIST_FAILED,
    payload: {
        error,
    },
});

//CLONE
export const clonePlanAction = (params) => ({
    type: planListTypes.CLONE_PLAN,
    payload: {
        params,
    },
});

export const clonePlanActionSuccess = (params) => ({
    type: planListTypes.CLONE_PLAN_SUCCESS,
    payload: {
        params,
    },
});
export const clonePlanActionFailed = (error) => ({
    type: planListTypes.CLONE_PLAN_FAILED,
    payload: {
        error,
    },
});

//KPI
export const kpiListPlanAction = (params) => ({
    type: planListTypes.KPI_LIST_PLAN,
    payload: {
        params,
    },
});

export const kpiListPlanActionSuccess = (params) => ({
    type: planListTypes.KPI_LIST_PLAN_SUCCESS,
    payload: {
        params,
    },
});
export const kpiListPlanActionFailed = (error) => ({
    type: planListTypes.KPI_LIST_PLAN_FAILED,
    payload: {
        error,
    },
});

//KPI follow
export const kpiFollowAction = (params) => ({
    type: planListTypes.KPI_FOLLOW,
    payload: {
        params,
    },
});

export const kpiFollowActionSuccess = (params) => ({
    type: planListTypes.KPI_FOLLOW_SUCCESS,
    payload: {
        params,
    },
});
export const kpiFollowActionFailed = (error) => ({
    type: planListTypes.KPI_FOLLOW_FAILED,
    payload: {
        error,
    },
});

//KPI follow
export const getWorkListAction = (params) => ({
    type: planListTypes.GET_WORK_LIST,
    payload: {
        params,
    },
});

export const getWorkListActionSuccess = (params) => ({
    type: planListTypes.GET_WORK_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getWorkListActionFailed = (error) => ({
    type: planListTypes.GET_WORK_LIST_FAILED,
    payload: {
        error,
    },
});

//UPDATE_REQUEST
export const updateRequestAction = (params) => ({
    type: planListTypes.UPDATE_REQUEST,
    payload: {
        params,
    },
});

export const updateRequestActionSuccess = (params) => ({
    type: planListTypes.UPDATE_REQUEST_SUCCESS,
    payload: {
        params,
    },
});
export const updateRequestActionFailed = (error) => ({
    type: planListTypes.UPDATE_REQUEST_FAILED,
    payload: {
        error,
    },
});

//get detail case add trinh ho so
export const getDetailAfterAddAction = (params) => ({
    type: planListTypes.GET_DETAIL_AFTER_ADD,
    payload: {
        params,
    },
});
export const getDetailAfterAddActionSuccess = (params) => ({
    type: planListTypes.GET_DETAIL_AFTER_ADD_SUCCESS,
    payload: {
        params,
    },
});
export const getDetailAfterAddActionFailed = (error) => ({
    type: planListTypes.GET_DETAIL_AFTER_ADD_FAILED,
    payload: {
        error,
    },
});

//DELETE JOBS
export const deleteJobsAction = (params) => ({
    type: planListTypes.DELETE_JOBS,
    payload: {
        params,
    },
});
export const deleteJobsActionActionSuccess = (params) => ({
    type: planListTypes.DELETE_JOBS_SUCCESS,
    payload: {
        params,
    },
});
export const deleteJobsActionActionFailed = (error) => ({
    type: planListTypes.DELETE_JOBS_FAILED,
    payload: {
        error,
    },
});

//CREATE_REQUEST
export const createRequestAction = (params) => ({
    type: planListTypes.CREATE_REQUEST,
    payload: {
        params,
    },
});
export const createRequestActionSuccess = (params) => ({
    type: planListTypes.CREATE_REQUEST_SUCCESS,
    payload: {
        params,
    },
});
export const createRequestActionFailed = (error) => ({
    type: planListTypes.CREATE_REQUEST_FAILED,
    payload: {
        error,
    },
});

//GET_NEXT_PERIOD
export const getNextPeriodAction = (params) => ({
    type: planListTypes.GET_NEXT_PERIOD,
    payload: {
        params,
    },
});
export const getNextPeriodActionSuccess = (params) => ({
    type: planListTypes.GET_NEXT_PERIOD_SUCCESS,
    payload: {
        params,
    },
});
export const getNextPeriodActionFailed = (error) => ({
    type: planListTypes.GET_NEXT_PERIOD_FAILED,
    payload: {
        error,
    },
});
