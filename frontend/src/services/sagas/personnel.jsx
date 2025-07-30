import { fetchError } from '@actions/common';
import { getDefaultAssignUserFailed, getDefaultAssignUserSuccess, getListAttitudeRatingFailed, getListAttitudeRatingSuccess, getListPersonnelFailed,
    getListPersonnelSuccess } from '@services/actions/personnel';
import { getDefaultAssignUserApi, getListAttitudeRatingApi, getListPersonnelApi } from '@services/apis/personnel';
import { FETCH_GET_DEFAULT_ASSIGN_USER, FETCH_GET_LIST_PERSONNEL, FETCH_LIST_ATTITUDE_RATING } from '@services/types/personnel';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionGetListPersonnel(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListPersonnelApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListPersonnelSuccess(data.result));
            } else {
                yield put(getListPersonnelFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListPersonnelFailed(data.result));
        }
    } catch (error) {
        yield put(getListPersonnelFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetListAttitudeRating(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListAttitudeRatingApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListAttitudeRatingSuccess(data.result));
            } else {
                yield put(getListAttitudeRatingFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListAttitudeRatingFailed(data.result));
        }
    } catch (error) {
        yield put(getListAttitudeRatingFailed(error));
        yield put(fetchError(error));
    }
}
function* actionGetDefaultAssignUser(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getDefaultAssignUserApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getDefaultAssignUserSuccess(data.result));
            } else {
                yield put(getDefaultAssignUserFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getDefaultAssignUserFailed(data.result));
        }
    } catch (error) {
        yield put(getDefaultAssignUserFailed(error));
        yield put(fetchError(error));
    }
}
export function* watchPersonnel() {
    yield takeLatest(FETCH_GET_LIST_PERSONNEL, actionGetListPersonnel);
    yield takeLatest(FETCH_LIST_ATTITUDE_RATING, actionGetListAttitudeRating);
    yield takeLatest(FETCH_GET_DEFAULT_ASSIGN_USER, actionGetDefaultAssignUser);
}
