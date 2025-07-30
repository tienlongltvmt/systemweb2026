import {
    put,
    takeLatest,
    call,
} from 'redux-saga/effects';
import { FETCH_LIST_NOTIFICATION,FETCH_READ_NOTIFICATION,FETCH_LIST_NOTIFICATION_HEAD, FETCH_LIST_NOTIFICATION_UNREAD_HEAD, FETCH_UPDATE_NOTIFICATION_UNREAD} from '@types/notification';
import {
    getListNotificaltionSuccess,getListNotificaltionFailed,
    getReadNotificaltionSuccess,getReadNotificaltionFailed,
    getListNotificaltionHeadSuccess,getListNotificaltionHeadFailed, actionGetUnreadNotiSuccess, actionGetUnreadNotiFailed, actionUpdateNotiUnreadSuccess, actionUpdateNotiUnreadFailed
} from '@actions/notification';
import {
    getListNotificaltionApi,getReadNotificaltionApi
} from '@apis/notification';

import { fetchError } from '@actions/common';
import { commonApi } from '@services/apis/common';
import { setNumberNoti } from '@commons/storage';

function* actionListNotificaltion(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListNotificaltionApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListNotificaltionSuccess(data.result));
            } else {
                yield put(getListNotificaltionFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListNotificaltionFailed(data.result));
        }
    } catch (error) {
        yield put(getListNotificaltionFailed(error));
        yield put(fetchError(error));
    }
}

function* actionReadNotificaltion(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getReadNotificaltionApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getReadNotificaltionSuccess(data.result));
            } else {
                yield put(getReadNotificaltionFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getReadNotificaltionFailed(data.result));
        }
    } catch (error) {
        yield put(getReadNotificaltionFailed(error));
        yield put(fetchError(error));
    }
}

function* actionListNotificaltionHead(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListNotificaltionApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListNotificaltionHeadSuccess(data.result));
            } else {
                yield put(getListNotificaltionHeadFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListNotificaltionHeadFailed(data.result));
        }
    } catch (error) {
        yield put(getListNotificaltionHeadFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetNotiUnread(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(commonApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                setNumberNoti(data?.result?.DATA)
                yield put(actionGetUnreadNotiSuccess(data.result));
            } else {
                yield put(actionGetUnreadNotiFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(actionGetUnreadNotiFailed(data.result));
        }
    } catch (error) {
        yield put(actionGetUnreadNotiFailed(error));
        yield put(fetchError(error));
    }
}
function* actionUpdateNotiUnread(action) {
    try {
        const { payload } = action;
        const { params } = payload;
        setNumberNoti(params)
        yield put(actionUpdateNotiUnreadSuccess(params));
    } catch (error) {
        yield put(actionUpdateNotiUnreadFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchNotifilcationDb() {
    yield takeLatest(FETCH_UPDATE_NOTIFICATION_UNREAD,actionUpdateNotiUnread);
    yield takeLatest(FETCH_LIST_NOTIFICATION_UNREAD_HEAD, actionGetNotiUnread);
    yield takeLatest(FETCH_LIST_NOTIFICATION, actionListNotificaltion);
    yield takeLatest(FETCH_READ_NOTIFICATION, actionReadNotificaltion);
    yield takeLatest(FETCH_LIST_NOTIFICATION_HEAD, actionListNotificaltionHead);
}
