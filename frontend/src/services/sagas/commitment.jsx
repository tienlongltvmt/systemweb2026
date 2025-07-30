import { fetchError } from '@actions/common';
import { getListCommitmentFailed, getListCommitmentSuccess } from '@services/actions/commitment';
import { getListCommitmentApi } from '@services/apis/commitment';
import { FETCH_GET_LIST_COMMITMENT } from '@services/types/commitment';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';



function* actionGetListCommitment(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListCommitmentApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListCommitmentSuccess(data.result));
            } else {
                yield put(getListCommitmentFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListCommitmentFailed(data.result));
        }
    } catch (error) {
        yield put(getListCommitmentFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchCommitment() {
    yield takeLatest(FETCH_GET_LIST_COMMITMENT, actionGetListCommitment);

}
