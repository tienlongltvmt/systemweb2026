import {
    NEWS_HOMEPAGE_DATA,
    NEWS_HOMEPAGE_DATA_FAILED,
    NEWS_HOMEPAGE_DATA_SUCCESS,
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
