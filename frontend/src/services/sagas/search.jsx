import { fetchError } from '@actions/common';
import { requestFailed } from '@services/actions/commonJob';
import { searchSuccess,
    searchFailed,searchStaffSuccess,searchStaffFailed, requestSuccess
} from '@services/actions/search';
import { requestApi, searchApi,searchStaffApi,requestNewApi} from '@services/apis/search';
import {FETCH_SEARCH,FETCH_SEARCH_STAFF, REQUEST_REQUEST,REQUEST_REQUEST_NEW
} from '@services/types/search';
import { call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionSearch(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(searchApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(searchSuccess({modelSearch: params.modelName, ...data.result}));
            } else {
                yield put(searchFailed({modelSearch: params.modelName, ...data.result}));
                yield put(fetchError({modelSearch: params.modelName, ...data.result}));
            }
        } else {
            yield put(searchFailed({modelSearch: params.modelName, ...data.result}));
        }
    } catch (error) {
        yield put(searchFailed(error));
        yield put(fetchError(error));
    }
}

function* actionSearchStaff(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(searchStaffApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(searchStaffSuccess({modelSearch: params.modelName, ...data.result}));
            } else {
                yield put(searchStaffFailed({modelSearch: params.modelName, ...data.result}));
                yield put(fetchError({modelSearch: params.modelName, ...data.result}));
            }
        } else {
            yield put(searchStaffFailed({modelSearch: params.modelName, ...data.result}));
        }
    } catch (error) {
        yield put(searchStaffFailed(error));
        yield put(fetchError(error));
    }
}

function* actionRequest(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(requestApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(requestSuccess({modelSearch: params.modelName, ...data.result}));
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

function* actionRequestNew(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(requestNewApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(requestSuccess({modelSearch: params.modelName, ...data.result}));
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

export function* watchSearch() {
    yield takeLatest(FETCH_SEARCH, actionSearch);
    yield takeLatest(REQUEST_REQUEST, actionRequest);
    yield takeLatest(REQUEST_REQUEST_NEW, actionRequestNew);
    yield takeLatest(FETCH_SEARCH_STAFF, actionSearchStaff);
}
