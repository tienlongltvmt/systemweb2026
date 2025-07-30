import { fetchError } from '@actions/common';
import { getListFundCenterFailed, getListFundCenterSuccess } from '@services/actions/fundCenter';
import { getListFundCenterApi } from '@services/apis/fundCenter';
import { FETCH_GET_LIST_FUND_CENTER } from '@services/types/fundCenter';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';



function* actionGetListFundCenter(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListFundCenterApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListFundCenterSuccess(data.result));
            } else {
                yield put(getListFundCenterFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListFundCenterFailed(data.result));
        }
    } catch (error) {
        yield put(getListFundCenterFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchFundCenter() {
    yield takeLatest(FETCH_GET_LIST_FUND_CENTER, actionGetListFundCenter);

}
