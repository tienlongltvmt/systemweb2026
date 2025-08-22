import { fetchError } from '@services/actions/common';
import {
    actionNewsHomePageDataFailed,
    actionNewsHomePageDataSuccess,
} from '@services/actions/news';
import { getNewsHomePageApi } from '@services/apis/newsAPI';
import { NEWS_HOMEPAGE_DATA } from '@services/types/news';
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

export function* watchNews() {
    yield takeLatest(NEWS_HOMEPAGE_DATA, sagaNewsHomePageData);
}
