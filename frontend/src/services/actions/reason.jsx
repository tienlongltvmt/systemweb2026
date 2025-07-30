import * as reasonTypes from '@types/reason';
export const getListReason = (params, history) => ({
    type: reasonTypes.FETCH_GET_LIST_REASON,
    payload: {
        params,
    },
    history,
});

export const getListReasonSuccess = (params) => ({
    type: reasonTypes.FETCH_GET_LIST_REASON_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListReasonFailed = (error) => ({
    type: reasonTypes.FETCH_GET_LIST_REASON_FAILED,
    payload: {
        error,
    },
});