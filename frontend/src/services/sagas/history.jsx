import { fetchError } from '@services/actions/common';
import { actionBackHistoryFailed, actionBackHistorySuccess, actionSaveHistoryFailed, actionSaveHistorySuccess } from '@services/actions/history';
import { FETCH_BACK_HISTORY, FETCH_SAVE_HISTORY } from '@services/types/history';
import {
    put,
    takeLatest,
} from 'redux-saga/effects';

function* actionSaveHistory(action) {
    try {
        const { payload } = action;
        const { params } = payload;
        yield put(actionSaveHistorySuccess(params));
    } catch (error) {
        yield put(actionSaveHistoryFailed(error));
        yield put(fetchError(error));
    }
}

function* actionBackHistory(action) {
    try {
        const { payload } = action;
        const { params } = payload;
        yield put(actionBackHistorySuccess(params));
    } catch (error) {
        yield put(actionBackHistoryFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchHistory() {
    yield takeLatest(FETCH_SAVE_HISTORY,actionSaveHistory);
    yield takeLatest(FETCH_BACK_HISTORY,actionBackHistory);
}
