import * as reportTypes from '@types/report';

//report info
export const getReportBusinessInfo = (params, history) => ({
    type: reportTypes.FETCH_GET_REPORT_INFO,
    payload: {
        params,
    },
    history,
});

export const getReportBusinessInfoSuccess = (params) => ({
    type: reportTypes.FETCH_GET_REPORT_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getReportBusinessInfoFailed = (error) => ({
    type: reportTypes.FETCH_GET_REPORT_INFO_FAILED,
    payload: {
        error,
    },
});
