import * as unitCodeTypes from '@types/unitCode';
export const getListUnitCode = (params, history) => ({
    type: unitCodeTypes.FETCH_GET_LIST_UNIT_CODE,
    payload: {
        params,
    },
    history,
});

export const getListUnitCodeSuccess = (params) => ({
    type: unitCodeTypes.FETCH_GET_LIST_UNIT_CODE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListUnitCodeFailed = (error) => ({
    type: unitCodeTypes.FETCH_GET_LIST_UNIT_CODE_FAILED,
    payload: {
        error,
    },
});