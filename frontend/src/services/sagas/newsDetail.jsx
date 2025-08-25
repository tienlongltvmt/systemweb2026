import { fetchError } from '@services/actions/common';
import cloneDeep from 'lodash/cloneDeep';

import {
    actionNewsDetailDataSuccess,
    actionNewsDetailDataFailed,
} from '@services/actions/newsDetail';
import { getNewsDetailApi, getNewsRelateDetailApi } from '@services/apis/newsDetail';
import { NEWS_DETAIL_DATA } from '@services/types/newsDetail';
import { call, put, takeLatest } from 'redux-saga/effects';

function* sagaNewsDetailData(action) {
    try {
        const response = yield call(getNewsDetailApi, action.payload.params.data);
        const newPayload = cloneDeep(action.payload.params.data);
        newPayload.params.kind_of_news_id = response?.data.result.DATA.DATA.kind_of_news.id;

        const res = yield call(getNewsRelateDetailApi, newPayload);
        yield put(
            actionNewsDetailDataSuccess({
                detail: response?.data.result,
                relate: res?.data.result,
            })
        );
    } catch (error) {
        yield put(actionNewsDetailDataFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchNewsDetail() {
    yield takeLatest(NEWS_DETAIL_DATA, sagaNewsDetailData);
}
