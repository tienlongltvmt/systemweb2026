import {
    NEWS_HOMEPAGE_DATA,
    NEWS_HOMEPAGE_DATA_FAILED,
    NEWS_HOMEPAGE_DATA_SUCCESS,
    NEWS_SEARCH,
    NEWS_SEARCH_SUCCESS,
    NEWS_SEARCH_FAILED,
    NEWS_CLEAR_SEARCH,
} from '@services/types/news';

export const actionNewsHomePageData = (params) => ({
    type: NEWS_HOMEPAGE_DATA,
    payload: {
        params,
    },
});
export const actionNewsHomePageDataSuccess = (params) => ({
    type: NEWS_HOMEPAGE_DATA_SUCCESS,
    payload: {
        data: params,
    },
});
export const actionNewsHomePageDataFailed = (error) => ({
    type: NEWS_HOMEPAGE_DATA_FAILED,
    payload: {
        error,
    },
});

// SEARCH NEWS
export const actionNewsSearch = (params, isLoadMore = false) => ({
    type: NEWS_SEARCH,
    payload: {
        params,
        isLoadMore,
    },
});
export const actionNewsSearchSuccess = (params, isLoadMore = false) => ({
    type: NEWS_SEARCH_SUCCESS,
    payload: {
        data: params,
        isLoadMore,
    },
});
export const actionNewsSearchFailed = (error) => ({
    type: NEWS_SEARCH_FAILED,
    payload: {
        error,
    },
});

// CLEAR SEARCH NEWS
export const actionClearNewsSearch = () => ({
    type: NEWS_CLEAR_SEARCH,
});
