import * as searchTypes from '@services/types/search';

// search
export const search = (params) => ({
    type: searchTypes.FETCH_SEARCH,
    payload: {
        params,
    },
});

export const searchSuccess = (params) => ({
    type: searchTypes.FETCH_SEARCH_SUCCESS,
    payload: {
        data: params,
    },
});

export const searchFailed = (error) => ({
    type: searchTypes.FETCH_SEARCH_FAILED,
    payload: {
        error,
    },
});

// data item
export const dataItemAction = (params) => ({
    type: searchTypes.DATA_ITEM_REQUEST,
    payload: {
        params,
    },
});

export const dataItemSuccess = (params) => ({
    type: searchTypes.DATA_ITEM_SUCCESS,
    payload: {
        params,
    },
});

export const dataItemFailed = (params) => ({
    type: searchTypes.DATA_ITEM_FAILED,
    payload: {
        params,
    },
});

//seảch  staff
export const searchStaff = (params) => ({
    type: searchTypes.FETCH_SEARCH_STAFF,

    payload: {
        params,
    },
});

export const searchStaffSuccess = (params) => ({
    type: searchTypes.FETCH_SEARCH_STAFF_SUCCESS,
    payload: {
        data: params,
    },
});

export const searchStaffFailed = (error) => ({
    type: searchTypes.FETCH_SEARCH_STAFF_FAILED,
    payload: {
        error,
    },
});

export const resetSearch = (params, history) => ({
    type: searchTypes.FETCH_RESET_SEARCH,
    payload: {
        params,
    },
    history,
});

export const request = (params) => ({
    type: searchTypes.REQUEST_REQUEST,
    payload: {
        params,
    },
});

export const requestNew = (params) => ({
    type: searchTypes.REQUEST_REQUEST_NEW,
    payload: {
        params,
    },
});

export const requestSuccess = (params) => ({
    type: searchTypes.REQUEST_SUCCESS,
    payload: {
        data: params,
    },
});

export const requestFailed = (error) => ({
    type: searchTypes.REQUEST_FAILED,
    payload: {
        error,
    },
});
