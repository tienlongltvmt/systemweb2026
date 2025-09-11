import { fetchError } from '@services/actions/common';
import {
    actionNewsHomePageDataFailed,
    actionNewsHomePageDataSuccess,
    actionNewsSearchSuccess,
    actionNewsSearchFailed,
} from '@services/actions/news';
import { getNewsHomePageApi, getDataSearchNewsApi } from '@services/apis/newsAPI';
import { NEWS_HOMEPAGE_DATA, NEWS_SEARCH } from '@services/types/news';
import { call, put, takeLatest } from 'redux-saga/effects';

function* sagaNewsHomePageData(action) {
    try {
        const response = yield call(getNewsHomePageApi, action.payload.params.data);
        yield put(actionNewsHomePageDataSuccess(response?.data.result));
    } catch (error) {
        yield put(actionNewsHomePageDataFailed(error));
        yield put(fetchError(error));
    }
}

//search news
function* sagaSearchNewsData(action) {
    try {
        const response = yield call(getDataSearchNewsApi, action.payload.params);

        yield put(actionNewsSearchSuccess(response?.data.result, action.payload.isLoadMore));
    } catch (error) {
        yield put(actionNewsSearchFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchNews() {
    yield takeLatest(NEWS_HOMEPAGE_DATA, sagaNewsHomePageData);
    yield takeLatest(NEWS_SEARCH, sagaSearchNewsData);
}
