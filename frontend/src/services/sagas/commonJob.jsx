import { fetchError } from '@actions/common';
import { request, requestFailed } from '@services/actions/commonJob';
import {
    searchFailed, searchSuccess
} from '@services/actions/search';
import { requestApi } from '@services/apis/commonJob';
import { REQUEST_REQUEST } from '@services/types/search';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(requestApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(request({modelSearch: params.modelName, ...data.result}));
            } else {
                yield put(requestFailed({modelSearch: params.modelName, ...data.result}));
                yield put(fetchError({modelSearch: params.modelName, ...data.result}));
            }
        } else {
            yield put(requestFailed({modelSearch: params.modelName, ...data.result}));
        }
    } catch (error) {
        yield put(requestFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchRequest() {
    yield takeLatest(REQUEST_REQUEST, actionRequest);
    
}
