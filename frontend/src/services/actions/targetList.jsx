import * as targetListTypes from '@types/targetList';

//Unit
export const getUnitListAction = (params) => ({
    type: targetListTypes.FETCH_UNIT_LIST,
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
    type: targetListTypes.FETCH_UNIT_LIST,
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
export const getSearchTreeListAction = (error) => ({
    type: targetListTypes.SEARCH_TARGET_TREE,
    payload: {
        error,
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
export const addTargetTreeListAction = (error) => ({
    type: targetListTypes.ADD_TARGET_TREE,
    payload: {
        error,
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
