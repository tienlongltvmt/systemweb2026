import {
    NEWS_DETAIL_DATA,
    NEWS_DETAIL_DATA_FAILED,
    NEWS_DETAIL_DATA_SUCCESS,
    NEWS_RELATE_DETAIL_DATA,
    NEWS_RELATE_DETAIL_DATA_FAILED,
    NEWS_RELATE_DETAIL_DATA_SUCCESS,
} from '@services/types/newsDetail';

export const actionNewsDetailData = (params) => ({
    type: NEWS_DETAIL_DATA,
    payload: {
        params,
    },
});
export const actionNewsDetailDataSuccess = (params) => ({
    type: NEWS_DETAIL_DATA_SUCCESS,
    payload: {
        data: params,
    },
});
export const actionNewsDetailDataFailed = (error) => ({
    type: NEWS_DETAIL_DATA_FAILED,
    payload: {
        error,
    },
});

export const actionNewsRelateDetailData = (params) => ({
    type: NEWS_RELATE_DETAIL_DATA,
    payload: {
        params,
    },
});
export const actionNewsRelateDetailDataSuccess = (params) => ({
    type: NEWS_RELATE_DETAIL_DATA_SUCCESS,
    payload: {
        data: params,
    },
});
export const actionNewsRelateDetailDataFailed = (error) => ({
    type: NEWS_RELATE_DETAIL_DATA_FAILED,
    payload: {
        error,
    },
});
