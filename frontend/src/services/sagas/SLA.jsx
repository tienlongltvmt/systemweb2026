import { fetchError } from '@actions/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { approveSLAFailed, approveSLASuccess, changeDeadlineFaild, changeDeadlineRequest, changeDeadlineSuccess, createSLAFailed, 
    createSLASuccess, infoSLAFailed, infoSLASuccess } from '@services/actions/SLA';
import { approveSLAApi, changeDeadlineApi, createSLAApi, infoSLAApi } from '@services/apis/SLA';
import { CHANGE_DEADLINE_REQUEST, FETCH_APPROVE_SLA, FETCH_CREATE_SLA, FETCH_INFO_SLA } from '@services/types/SLA';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';



function* actionCreateSLA(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(createSLAApi, params);
        const {status, data} = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(data.result.MESSAGE);
                yield put(createSLASuccess(data.result));
            } else {
                toastFail(data.result.MESSAGE);
                yield put(createSLAFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(createSLAFailed(data.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(createSLAFailed(error));
        yield put(fetchError(error));
    }
}

function* actionApproveSLA(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(approveSLAApi, params);
        const {status, data} = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(data.result.MESSAGE);
                yield put(approveSLASuccess(data.result));
            } else {
                toastFail(data.result.MESSAGE);
                yield put(approveSLAFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(approveSLAFailed(data.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(approveSLAFailed(error));
        yield put(fetchError(error));
    }
}
function* actionInfoSLA(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(infoSLAApi, params);

        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(infoSLASuccess(data.result));
            } else {
                yield put(infoSLAFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(infoSLAFailed(data.result));
        }
    } catch (error) {
        yield put(infoSLAFailed(error));
        yield put(fetchError(error));
    }
}

function* actionChangeDeadline(action) { //change deadline
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(changeDeadlineApi, params);
        const {status, data} = response;
        if (status === 200 && _.isEmpty(data.error)) {
            if (data && data.result.RESULT === 'SUCCESS') {
                toastSuccess(data.result.MESSAGE);
                yield put(changeDeadlineSuccess(data.result));
            } else {
                toastFail(data.result.MESSAGE);
                yield put(changeDeadlineFaild(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            toastFail(data?.error?.message);
            yield put(changeDeadlineFaild(data.result));
        }
    } catch (error) {
        toastFail(error);
        yield put(changeDeadlineFaild(error));
        yield put(fetchError(error));
    }
}


export function* watchSLA() {
    yield takeLatest(FETCH_CREATE_SLA, actionCreateSLA);
    yield takeLatest(FETCH_INFO_SLA, actionInfoSLA);
    yield takeLatest(FETCH_APPROVE_SLA, actionApproveSLA);
    yield takeLatest(CHANGE_DEADLINE_REQUEST, actionChangeDeadline)
}
