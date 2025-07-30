import * as categoryTypes from '@types/category';
export const getListCategory = (params, history) => ({
    type: categoryTypes.FETCH_GET_LIST_CATEGORY,
    payload: {
        params,
    },
    history,
});

export const getListCategorySuccess = (params) => ({
    type: categoryTypes.FETCH_GET_LIST_CATEGORY_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListCategoryFailed = (error) => ({
    type: categoryTypes.FETCH_GET_LIST_CATEGORY_FAILED,
    payload: {
        error,
    },
});
//reset
export const resetCategory = (params, history) => ({
    type: categoryTypes.FETCH_RESET_LIST_CATEGORY,
    payload: {
        params,
    },
    history,
});
export const getListSearchCategory = (params, history) => ({
    type: categoryTypes.FETCH_SEARCH_LIST_CATEGORY,
    payload: {
        params,
    },
    history,
});

export const getListSearchCategorySuccess = (params) => ({
    type: categoryTypes.FETCH_SEARCH_LIST_CATEGORY_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListSearchCategoryFailed = (error) => ({
    type: categoryTypes.FETCH_SEARCH_LIST_CATEGORY_FAILED,
    payload: {
        error,
    },
});

export const resetSearchCategory = (params, history) => ({
    type: categoryTypes.FETCH_RESET_SEARCH_LIST_CATEGORY,
    payload: {
        params,
    },
    history,
});