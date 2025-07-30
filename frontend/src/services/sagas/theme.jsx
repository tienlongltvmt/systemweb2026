import { fetchError } from '@actions/common';
import { getListThemeFailed, getListThemeSuccess,
         getListThemeGroupBySuccess, getListThemeGroupByFailed,
         getListSearchThemeGroupBySuccess, getListSearchThemeGroupByFailed } from '@services/actions/theme';
import { getListThemeApi, getListThemeGroupByApi, getListSearchThemeGroupByApi } from '@services/apis/theme';
import { FETCH_GET_LIST_THEME, FETCH_GET_LIST_THEME_GROUP_BY, FETCH_GET_LIST_SEARCH_THEME_GROUP_BY } from '@services/types/theme';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';



function* actionGetListTheme(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListThemeApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListThemeSuccess(data.result));
            } else {
                yield put(getListThemeFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListThemeFailed(data.result));
        }
    } catch (error) {
        yield put(getListThemeFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListThemeGroupBy(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListThemeGroupByApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListThemeGroupBySuccess(data.result));
            } else {
                yield put(getListThemeGroupByFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListThemeGroupByFailed(data.result));
        }
    } catch (error) {
        yield put(getListThemeGroupByFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListSearchThemeGroupBy(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListSearchThemeGroupByApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListSearchThemeGroupBySuccess(data.result));
            } else {
                yield put(getListSearchThemeGroupByFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListSearchThemeGroupByFailed(data.result));
        }
    } catch (error) {
        yield put(getListSearchThemeGroupByFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchTheme() {
    yield takeLatest(FETCH_GET_LIST_THEME, actionGetListTheme);
    yield takeLatest(FETCH_GET_LIST_THEME_GROUP_BY, actionGetListThemeGroupBy);
    yield takeLatest(FETCH_GET_LIST_SEARCH_THEME_GROUP_BY, actionGetListSearchThemeGroupBy);

}
