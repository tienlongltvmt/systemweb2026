import * as commitmentTypes from '@types/commitment';
export const getListCommitment = (params, history) => ({
    type: commitmentTypes.FETCH_GET_LIST_COMMITMENT,
    payload: {
        params,
    },
    history,
});

export const getListCommitmentSuccess = (params) => ({
    type: commitmentTypes.FETCH_GET_LIST_COMMITMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListCommitmentFailed = (error) => ({
    type: commitmentTypes.FETCH_GET_LIST_COMMITMENT_FAILED,
    payload: {
        error,
    },
});

export const actionResetCommitment = (params) =>({
    type: commitmentTypes.FETCH_RESET_COMMIMENT,
    payload: {
        params,
    },
})