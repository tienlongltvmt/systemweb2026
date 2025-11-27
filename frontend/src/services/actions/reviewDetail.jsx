import * as types from '@types/reviewDetail';

export const createReviewDetailAction = (params) => ({
    type: types.CREATE_REVIEW_DETAIL,
    payload: {
        params,
    },
});

export const createReviewDetailSuccess = (params) => ({
    type: types.CREATE_REVIEW_DETAIL_SUCCESS,
    payload: {
        params,
    },
});

export const createReviewDetailFailed = (error) => ({
    type: types.CREATE_REVIEW_DETAIL_FAILED,
    payload: {
        error,
    },
});

export const updateReviewDetailAction = (params) => ({
    type: types.UPDATE_REVIEW_DETAIL,
    payload: {
        params,
    },
});

export const updateReviewDetailSuccess = (params) => ({
    type: types.UPDATE_REVIEW_DETAIL_SUCCESS,
    payload: {
        params,
    },
});

export const updateReviewDetailFailed = (error) => ({
    type: types.UPDATE_REVIEW_DETAIL_FAILED,
    payload: {
        error,
    },
});
