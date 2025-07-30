import { fetchError } from '@actions/common';
import { getListReasonFailed, getListReasonSuccess } from '@services/actions/reason';
import { getListReasonApi } from '@services/apis/reason';
import { FETCH_GET_LIST_REASON } from '@services/types/reason';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';



function* actionGetListReason(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListReasonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListReasonSuccess(data.result));
            } else {
                yield put(getListReasonFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListReasonFailed(data.result));
        }
    } catch (error) {
        yield put(getListReasonFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchReason() {
    yield takeLatest(FETCH_GET_LIST_REASON, actionGetListReason);

}
