import { fetchError } from '@services/actions/common';
import {
    getPossitionListFailed,
    getPossitionListSuccess,
    getUnitListFailed,
    getUnitListSuccess,
} from '@services/actions/targetList';
import {
    getListPossitionApi,
    getListUnitApi,
    getTargetListApi,
} from '@services/apis/targetListApi';
import {
    FETCH_POSSITION_LIST,
    FETCH_TARGET_LIST,
    FETCH_UNIT_LIST,
} from '@services/types/targetList';
import { call, put, takeLatest } from 'redux-saga/effects';

//
function* actionGetUnitList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getListUnitApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getUnitListSuccess(data.result));
            } else {
                yield put(getUnitListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetPossitionList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getListPossitionApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getPossitionListSuccess(data.result));
            } else {
                yield put(getPossitionListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

function* actionGetTargetList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getTargetListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getPossitionListSuccess(data.result));
            } else {
                yield put(getPossitionListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}

export function* watchTargetList() {
    yield takeLatest(FETCH_UNIT_LIST, actionGetUnitList);
    yield takeLatest(FETCH_POSSITION_LIST, actionGetPossitionList);
    yield takeLatest(FETCH_TARGET_LIST, actionGetTargetList);
}
