import { fetchError } from '@actions/common';
import {
    getReportBusinessInfoSuccess,getReportBusinessInfoFailed
} from '@services/actions/report';

import { 
    getReportBusinessInfoApi
} from '@services/apis/report';

import { 
    FETCH_GET_REPORT_INFO
} from '@services/types/report';

import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionGetReportBusinessInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getReportBusinessInfoApi, params);

        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getReportBusinessInfoSuccess(data.result));
            } else {
                yield put(getReportBusinessInfoFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getReportBusinessInfoFailed(data.result));
        }
    } catch (error) {
        yield put(getReportBusinessInfoFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchReport() {
    yield takeLatest(FETCH_GET_REPORT_INFO, actionGetReportBusinessInfo);
}