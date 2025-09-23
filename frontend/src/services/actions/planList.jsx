import * as planListTypes from '@types/planList';


export const getPlanListAction = (params) => ({
    type: planListTypes.FETCH_PLAN_LIST,
    payload: {
        params,
    },
});
export const getPlanListSuccess = (params) => ({
    type: planListTypes.FETCH_PLAN_LIST_SUCCESS,
    payload: {
        params,
    },
});
export const getPlanListFailed = (error) => ({
    type: planListTypes.FETCH_PLAN_LIST_FAILED,
    payload: {
        error,
    },
});

