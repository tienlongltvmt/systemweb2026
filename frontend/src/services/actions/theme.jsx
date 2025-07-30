import * as themeTypes from '@types/theme';
export const getListTheme = (params, history) => ({
    type: themeTypes.FETCH_GET_LIST_THEME,
    payload: {
        params,
    },
    history,
});

export const getListThemeSuccess = (params) => ({
    type: themeTypes.FETCH_GET_LIST_THEME_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListThemeFailed = (error) => ({
    type: themeTypes.FETCH_GET_LIST_THEME_FAILED,
    payload: {
        error,
    },
});

export const getListThemeGroupBy = (params, history) => ({
    type: themeTypes.FETCH_GET_LIST_THEME_GROUP_BY,
    payload: {
        params,
    },
    history,
});

export const getListThemeGroupBySuccess = (params) => ({
    type: themeTypes.FETCH_GET_LIST_THEME_GROUP_BY_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListThemeGroupByFailed = (error) => ({
    type: themeTypes.FETCH_GET_LIST_THEME_GROUP_BY_FAILED,
    payload: {
        error,
    },
});

export const resetThemeGroupBy = (params, history) => ({
    type: themeTypes.FETCH_RESET_LIST_THEME_GROUP_BY,
    payload: {
        params,
    },
    history,
});

export const getListSearchThemeGroupBy = (params, history) => ({
    type: themeTypes.FETCH_GET_LIST_SEARCH_THEME_GROUP_BY,
    payload: {
        params,
    },
    history,
});

export const getListSearchThemeGroupBySuccess = (params) => ({
    type: themeTypes.FETCH_GET_LIST_SEARCH_THEME_GROUP_BY_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListSearchThemeGroupByFailed = (error) => ({
    type: themeTypes.FETCH_GET_LIST_SEARCH_THEME_GROUP_BY_FAILED,
    payload: {
        error,
    },
});

export const resetSearchThemeGroupBy = (params, history) => ({
    type: themeTypes.FETCH_RESET_LIST_SEARCH_THEME_GROUP_BY,
    payload: {
        params,
    },
    history,
});