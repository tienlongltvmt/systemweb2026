import { fetchError } from '@actions/common';
import { getListUnitCodeFailed, getListUnitCodeSuccess } from '@services/actions/unitCode';
import { getListUnitCodeApi } from '@services/apis/unitCode';
import { FETCH_GET_LIST_UNIT_CODE } from '@services/types/unitCode';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionGetListUnitCode(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListUnitCodeApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListUnitCodeSuccess(data.result));
            } else {
                yield put(getListUnitCodeFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListUnitCodeFailed(data.result));
        }
    } catch (error) {
        yield put(getListUnitCodeFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchUnitCode() {
    yield takeLatest(FETCH_GET_LIST_UNIT_CODE, actionGetListUnitCode);

}
