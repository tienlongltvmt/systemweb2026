import * as SLATypes from '@types/SLA';
export const createSLA = (params, history) => ({
    type: SLATypes.FETCH_CREATE_SLA,
    payload: {
        params,
    },
    history,
});

export const createSLASuccess = (params) => ({
    type: SLATypes.FETCH_CREATE_SLA_SUCCESS,
    payload: {
        data: params,
    },
});

export const createSLAFailed = (error) => ({
    type: SLATypes.FETCH_CREATE_SLA_FAILED,
    payload: {
        error,
    },
});
// thông tin thay dổi SLA
export const infoSLA = (params, history) => ({
    type: SLATypes.FETCH_INFO_SLA,
    payload: {
        params,
    },
    history,
});

export const infoSLASuccess = (params) => ({
    type: SLATypes.FETCH_INFO_SLA_SUCCESS,
    payload: {
        data: params,
    },
});

export const infoSLAFailed = (error) => ({
    type: SLATypes.FETCH_INFO_SLA_FAILED,
    payload: {
        error,
    },
});
// phê duyệt SLA
export const approveSLA = (params, history) => ({
    type: SLATypes.FETCH_APPROVE_SLA,
    payload: {
        params,
    },
    history,
});

export const approveSLASuccess = (params) => ({
    type: SLATypes.FETCH_APPROVE_SLA_SUCCESS,
    payload: {
        data: params,
    },
});

export const approveSLAFailed = (error) => ({
    type: SLATypes.FETCH_APPROVE_SLA_FAILED,
    payload: {
        error,
    },
});

//change deadline sla
export const changeDeadlineRequest = (params, history) => ({
    type: SLATypes.CHANGE_DEADLINE_REQUEST,
    payload: {
        params,
    },
    history,
});

export const changeDeadlineSuccess = (params) => ({
    type: SLATypes.CHANGE_DEADLINE_SUCCESS,
    payload: {
        data: params,
    },
});

export const changeDeadlineFaild = (error) => ({
    type: SLATypes.CHANGE_DEADLINE_FAILD,
    payload: {
        error,
    },
});