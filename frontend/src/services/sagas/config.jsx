import {
    put,
    takeLatest,
    call,
} from 'redux-saga/effects';
import { fetchError } from '@actions/common';
import { getConfigInfoApi, getUrgencyConfigApi, getDeadLineApi, getServiceInfoApi } from '@services/apis/config';
import { getAttributeConfigFailed, getAttributeConfigSuccess, getConfigInfoFailed, 
    getConfigInfoSuccess, getImpactConfigFailed, getImpactConfigSuccess, 
    getUrgencyConfigFailed, getUrgencyConfigSuccess,
    getDeadlineSuccess, getDeadlineFailed, 
    getServiceInfoSuccess, getServiceInfoFailed, getServiceInfo
} from '@services/actions/config';
import { FETCH_GET_ATTRIBUTE_CONFIG, FETCH_GET_CONFIG_INFO,
    FETCH_GET_DEADLINE_DATE,
    FETCH_GET_IMPACT_CONFIG,
    FETCH_GET_URGENCY_CONFIG,
    FETCH_GET_SERVICE_INFO
} from '@services/types/config';

function* actionGetConfigInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getConfigInfoApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getConfigInfoSuccess(data.result));
            } else {
                yield put(getConfigInfoFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getConfigInfoFailed(data.result));
        }
    } catch (error) {
        yield put(getConfigInfoFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetUrgencyConfig(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getUrgencyConfigApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getUrgencyConfigSuccess(data.result));
            } else {
                yield put(getUrgencyConfigFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getUrgencyConfigFailed(data.result));
        }
    } catch (error) {
        yield put(getUrgencyConfigFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetImpactConfig(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getUrgencyConfigApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getImpactConfigSuccess(data.result));
            } else {
                yield put(getImpactConfigFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getImpactConfigFailed(data.result));
        }
    } catch (error) {
        yield put(getImpactConfigFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetAttributeConfig(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getUrgencyConfigApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getAttributeConfigSuccess(data.result));
            } else {
                yield put(getAttributeConfigFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getAttributeConfigFailed(data.result));
        }
    } catch (error) {
        yield put(getAttributeConfigFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetDeadLine(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getDeadLineApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getDeadlineSuccess(data.result));
            } else {
                yield put(getDeadlineFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getDeadlineFailed(data.result));
        }
    } catch (error) {
        yield put(getDeadlineFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetServiceInfo(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getServiceInfoApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getServiceInfoSuccess(data.result));
            } else {
                yield put(getServiceInfoFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getServiceInfoFailed(data.result));
        }
    } catch (error) {
        yield put(getServiceInfoFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchInfo() {
    yield takeLatest(FETCH_GET_CONFIG_INFO, actionGetConfigInfo);
    yield takeLatest(FETCH_GET_URGENCY_CONFIG, actionGetUrgencyConfig);
    yield takeLatest(FETCH_GET_IMPACT_CONFIG, actionGetImpactConfig);
    yield takeLatest(FETCH_GET_ATTRIBUTE_CONFIG, actionGetAttributeConfig);
    yield takeLatest(FETCH_GET_DEADLINE_DATE, actionGetDeadLine);
    yield takeLatest(FETCH_GET_SERVICE_INFO, actionGetServiceInfo);
}
