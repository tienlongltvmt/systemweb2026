import * as fundCenterTypes from '@types/fundCenter';
export const getListFundCenter = (params, history) => ({
    type: fundCenterTypes.FETCH_GET_LIST_FUND_CENTER,
    payload: {
        params,
    },
    history,
});

export const getListFundCenterSuccess = (params) => ({
    type: fundCenterTypes.FETCH_GET_LIST_FUND_CENTER_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListFundCenterFailed = (error) => ({
    type: fundCenterTypes.FETCH_GET_LIST_FUND_CENTER_FAILED,
    payload: {
        error,
    },
});

export const actionResetFundCenter = params =>({
    type:fundCenterTypes.FETCH_RESET_FUND_CENTER,
    payload:{
        params
    }
})