import {
    put,
    takeLatest,
    call,
} from 'redux-saga/effects';
import { FETCH_FORGOT} from '@types/forgot';
import {
    forgotSuccess,
    forgotFailed,
} from '@actions/forgot';
import {
    forgotApi,
} from '@apis/forgot';

import { fetchError } from '@actions/common';

function* actionForgot(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(forgotApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(forgotSuccess(data.result));
            } else {
                yield put(forgotFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(forgotFailed(data.result));
        }
    } catch (error) {
        yield put(forgotFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchForgot() {
    yield takeLatest(FETCH_FORGOT, actionForgot);
}
