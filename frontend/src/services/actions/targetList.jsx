import * as targetListTypes from '@types/targetList';

//Unit
export const getUnitListActionTarget = (params) => ({
    type: targetListTypes.FETCH_UNIT_LIST_TARGET,
    payload: {
        params,
    },
});
export const getUnitListSuccess = (params) => ({
    type: targetListTypes.FETCH_UNIT_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getUnitListFailed = (error) => ({
    type: targetListTypes.FETCH_UNIT_LIST_FAILED,
    payload: {
        error,
    },
});

// getListPossitionApi
export const getPossitionListAction = (params) => ({
    type: targetListTypes.FETCH_UNIT_LIST_TARGET,
    payload: {
        params,
    },
});
export const getPossitionListSuccess = (params) => ({
    type: targetListTypes.FETCH_UNIT_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getPossitionListFailed = (error) => ({
    type: targetListTypes.FETCH_UNIT_LIST_FAILED,
    payload: {
        error,
    },
});

// getTargetListAction
export const getTargetListAction = (params) => ({
    type: targetListTypes.FETCH_TARGET_LIST,
    payload: {
        params,
    },
});
export const getTargetListSuccess = (params) => ({
    type: targetListTypes.FETCH_TARGET_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getTargetListFailed = (error) => ({
    type: targetListTypes.FETCH_TARGET_LIST_FAILED,
    payload: {
        error,
    },
});

// Search Tree List
export const getSearchTreeListAction = (params) => ({
    type: targetListTypes.SEARCH_TARGET_TREE,
    payload: {
        params,
    },
});
export const getSearchTreeListActionSuccess = (params) => ({
    type: targetListTypes.SEARCH_TARGET_TREE_SUCCESS,
    payload: {
        params,
    },
});
export const getSearchTreeListActionFailed = (error) => ({
    type: targetListTypes.SEARCH_TARGET_TREE_FAILED,
    payload: {
        error,
    },
});

// ADD_TARGET_TREE
export const addTargetTreeListAction = (params) => ({
    type: targetListTypes.ADD_TARGET_TREE,
    payload: {
        params,
    },
});
export const addTargetTreeListActionSuccess = (params) => ({
    type: targetListTypes.ADD_TARGET_TREE_SUCCESS,
    payload: {
        params,
    },
});
export const addTargetTreeListActionFailed = (error) => ({
    type: targetListTypes.ADD_TARGET_TREE_FAILED,
    payload: {
        error,
    },
});

//APPLY_WITH_MONTH
export const applyWithMonthAction = (params) => ({
    type: targetListTypes.APPLY_WITH_MONTH,
    payload: {
        params,
    },
});
export const applyWithMonthActionSuccess = (params) => ({
    type: targetListTypes.APPLY_WITH_MONTH_SUCCESS,
    payload: {
        params,
    },
});
export const applyWithMonthActionFailed = (error) => ({
    type: targetListTypes.APPLY_WITH_MONTH_FAILED,
    payload: {
        error,
    },
});

//ADD_TARGET_FOR_MONTH
export const addTargetForMonthAction = (params) => ({
    type: targetListTypes.ADD_TARGET_FOR_MONTH,
    payload: {
        params,
    },
});
export const addTargetForMonthActionSuccess = (params) => ({
    type: targetListTypes.ADD_TARGET_FOR_MONTH_SUCCESS,
    payload: {
        params,
    },
});
export const addTargetForMonthActionFailed = (error) => ({
    type: targetListTypes.ADD_TARGET_FOR_MONTH_FAILED,
    payload: {
        error,
    },
});

//SUBMIT_TARGET
export const submitTargetAction = (params) => ({
    type: targetListTypes.SUBMIT_TARGET,
    payload: {
        params,
    },
});
export const submitTargetActionSuccess = (params) => ({
    type: targetListTypes.SUBMIT_TARGET_SUCCESS,
    payload: {
        params,
    },
});
export const submitTargetActionFailed = (error) => ({
    type: targetListTypes.SUBMIT_TARGET_FAILED,
    payload: {
        error,
    },
});

//get detail
export const getDetailTargetAction = (params) => ({
    type: targetListTypes.GET_DETAIL_TARGET,
    payload: {
        params,
    },
});
export const getDetailTargetActionSuccess = (params) => ({
    type: targetListTypes.GET_DETAIL_TARGET_SUCCESS,
    payload: {
        params,
    },
});
export const getDetailTargetActionFailed = (error) => ({
    type: targetListTypes.GET_DETAIL_TARGET_FAILED,
    payload: {
        error,
    },
});

//RequestTypesForObjective
export const getRequestTypesForObjective = (params) => ({
    type: targetListTypes.GET_REQUEST_TYPES_FOR_OBJECTTIVE,
    payload: {
        params,
    },
});

export const getRequestTypesForObjectiveSuccess = (params) => ({
    type: targetListTypes.GET_REQUEST_TYPES_FOR_OBJECTTIVE_SUCCESS,
    payload: {
        params,
    },
});

export const getRequestTypesForObjectiveFalse = (error) => ({
    type: targetListTypes.FETCH_REQUEST_TYPES_FOR_OBJECTTIVE_FALSE,
    payload: {
        error,
    },
});

//get detail
export const deleteTargetAction = (params) => ({
    type: targetListTypes.DELETE_TARGET,
    payload: {
        params,
    },
});

export const deleteTargetActionSuccess = (params) => ({
    type: targetListTypes.DELETE_TARGET_SUCCESS,
    payload: {
        params,
    },
});
export const deleteTargetActionFailed = (error) => ({
    type: targetListTypes.DELETE_TARGET_FAILED,
    payload: {
        error,
    },
});

//get CHILD TARGET
export const getChildTargetAction = (params) => ({
    type: targetListTypes.GET_CHILD_TARGET,
    payload: {
        params,
    },
});

export const getChildTargetActionSuccess = (params) => ({
    type: targetListTypes.GET_CHILD_TARGET_SUCCESS,
    payload: {
        params,
    },
});

export const getChildTargetActionFailed = (error) => ({
    type: targetListTypes.GET_CHILD_TARGET_FAILED,
    payload: {
        error,
    },
});

// CREATE_OBJECTIVE
export const createObjective = (payload) => ({
    type: targetListTypes.CREATE_OBJECTIVE,
    payload,
});

export const createObjectiveSuccess = (params) => ({
    type: targetListTypes.CREATE_OBJECTIVE_SUCCESS,
    payload: {
        params,
    },
});

export const createObjectiveFalse = (error) => ({
    type: targetListTypes.CREATE_OBJECTIVE_FALSE,
    payload: {
        error,
    },
});

export const updateObjective = (payload) => ({
    type: targetListTypes.UPDATE_OBJECTIVE,
    payload,
});
export const updateObjectiveSuccess = (params) => ({
    type: targetListTypes.UPDATE_OBJECTIVE_SUCCESS,
    payload: {
        params,
    },
});
export const updateObjectiveFalse = (error) => ({
    type: targetListTypes.UPDATE_OBJECTIVE_FALSE,
    payload: {
        error,
    },
});

export const createNewVersion = (params) => ({
    type: targetListTypes.CREATE_NEW_VERSION,
    payload: {
        params,
    },
});
export const createNewVersionSuccess = (params) => ({
    type: targetListTypes.CREATE_NEW_VERSION_SUCCESS,
    payload: {
        params,
    },
});
export const createNewVersionFalse = (error) => ({
    type: targetListTypes.CREATE_NEW_VERSION_FALSE,
    payload: {
        error,
    },
});

// get target month
export const getTargetMonth = (params) => ({
    type: targetListTypes.GET_TARGET_MONTH,
    payload: {
        params,
    },
});

export const getTargetMonthSuccess = (params) => ({
    type: targetListTypes.GET_TARGET_MONTH_SUCCESS,
    payload: {
        params,
    },
});

export const getTargetMonthFalse = (error) => ({
    type: targetListTypes.GET_TARGET_MONTH_FALSE,
    payload: {
        error,
    },
});

// get Clone
export const getCloneTarget = (params) => ({
    type: targetListTypes.GET_CLONE_TARGET,
    payload: {
        params,
    },
});

export const getCloneTargetSuccess = (params) => ({
    type: targetListTypes.GET_CLONE_TARGET_SUCCESS,
    payload: {
        params,
    },
});

export const getCloneTargetFalse = (error) => ({
    type: targetListTypes.GET_CLONE_TARGET_FALSE,
    payload: {
        error,
    },
});

// export excel
export const exportExcelTarget = (params) => ({
    type: targetListTypes.EXPORT_EXCEL_TARGET,
    payload: {
        params,
    },
});

export const exportExcelTargetSuccess = (params) => ({
    type: targetListTypes.EXPORT_EXCEL_SUCCESS,
    payload: {
        params,
    },
});

export const exportExcelTargetFalse = (error) => ({
    type: targetListTypes.EXPORT_EXCEL_FALSE,
    payload: {
        error,
    },
});

// create request
export const createRequestTarget = (params) => ({
    type: targetListTypes.CREATE_REQUEST_TARGET,
    payload: {
        params,
    },
});

// check create objective
export const checkCreateObjective = (params, callback) => ({
    type: targetListTypes.CHECK_CREATE_OBJECTIVE,
    payload: {
        params,
        callback,
    },
});

export const checkCreateObjectiveSuccess = (params) => ({
    type: targetListTypes.CHECK_CREATE_OBJECTIVE_SUCCESS,
    payload: {
        params,
    },
});

export const checkCreateObjectiveFailed = (error) => ({
    type: targetListTypes.CHECK_CREATE_OBJECTIVE_FAILED,
    payload: {
        error,
    },
});

// get monthly period list
export const getMonthlyPeriodList = (params) => ({
    type: targetListTypes.GET_MONTHLY_PERIOD_LIST,
    payload: {
        params,
    },
});

export const getMonthlyPeriodListSuccess = (params) => ({
    type: targetListTypes.GET_MONTHLY_PERIOD_LIST_SUCCESS,
    payload: {
        params,
    },
});

export const getMonthlyPeriodListFailed = (error) => ({
    type: targetListTypes.GET_MONTHLY_PERIOD_LIST_FAILED,
    payload: {
        error,
    },
});

// submit objective request
export const submitObjectiveRequest = ({ id, callback, errorCallback }) => ({
    type: targetListTypes.SUBMIT_OBJECTIVE_REQUEST,
    payload: {
        params: { id }, // API nhận id
        callback,
        errorCallback,
    },
});

export const submitObjectiveRequestSuccess = (params) => ({
    type: targetListTypes.SUBMIT_OBJECTIVE_REQUEST_SUCCESS,
    payload: {
        params,
    },
});

export const submitObjectiveRequestFailed = (error) => ({
    type: targetListTypes.SUBMIT_OBJECTIVE_REQUEST_FAILED,
    payload: {
        error,
    },
});

// Clear target detail data
export const clearTargetDetailData = () => ({
    type: targetListTypes.CLEAR_TARGET_DETAIL_DATA,
});

// get yearly period list
export const getYearlyPeriodListTarget = (params, callback) => ({
    type: targetListTypes.TARGET_GET_YEARLY_PERIOD_LIST,
    payload: {
        params,
        callback,
    },
});
export const getYearlyPeriodListTargetSuccess = (data) => ({
    type: targetListTypes.TARGET_GET_YEARLY_PERIOD_LIST_SUCCESS,
    payload: {
        data,
    },
});
export const getYearlyPeriodListTargetFailed = (error) => ({
    type: targetListTypes.TARGET_GET_YEARLY_PERIOD_LIST_FAILED,
    payload: {
        error,
    },
});
