import * as forgotTypes from '@types/forgot';

export const postForgot = (params, history) => ({
    type: forgotTypes.FETCH_FORGOT,
    payload: {
        params,
    },
    history,
});

export const forgotSuccess = (params) => ({
    type: forgotTypes.FETCH_FORGOT_SUCCESS,
    payload: {
        data: params,
    },
});

export const forgotFailed = (error) => ({
    type: forgotTypes.FETCH_FORGOT_FAILED,
    payload: {
        error,
    },
});