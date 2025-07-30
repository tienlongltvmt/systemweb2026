import { fetchError } from '@actions/common';
import { getListCategoryFailed, getListCategorySuccess, getListSearchCategorySuccess, getListSearchCategoryFailed } from '@services/actions/category';
import { getListCategoryApi } from '@services/apis/category';
import { FETCH_GET_LIST_CATEGORY, FETCH_SEARCH_LIST_CATEGORY } from '@services/types/category';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';

function* actionGetListCategory(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListCategoryApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListCategorySuccess(data.result));
            } else {
                yield put(getListCategoryFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListCategoryFailed(data.result));
        }
    } catch (error) {
        yield put(getListCategoryFailed(error));
        yield put(fetchError(error));
    }
}

function* actionGetListSearchCategory(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(getListCategoryApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListSearchCategorySuccess(data.result));
            } else {
                yield put(getListSearchCategoryFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListSearchCategoryFailed(data.result));
        }
    } catch (error) {
        yield put(getListSearchCategoryFailed(error));
        yield put(fetchError(error));
    }
}


export function* watchCategory() {
    yield takeLatest(FETCH_GET_LIST_CATEGORY, actionGetListCategory);
    yield takeLatest(FETCH_SEARCH_LIST_CATEGORY, actionGetListSearchCategory);

}
