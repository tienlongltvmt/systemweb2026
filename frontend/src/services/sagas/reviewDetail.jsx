import { fetchError } from '@services/actions/common';
import {
    createReviewDetailSuccess,
    createReviewDetailFailed,
    updateReviewDetailSuccess,
    updateReviewDetailFailed,
} from '@services/actions/reviewDetail';
import { CREATE_REVIEW_DETAIL, UPDATE_REVIEW_DETAIL } from '@services/types/reviewDetail';
import { put, takeLatest } from 'redux-saga/effects';

function* actionCreateReviewDetail(action) {
    try {
        const { params } = action.payload;
        yield put(createReviewDetailSuccess(params));
    } catch (error) {
        yield put(createReviewDetailFailed(error));
        yield put(fetchError(error));
    }
}

function* actionUpdateReviewDetail(action) {
    try {
        const { params } = action.payload;
        yield put(updateReviewDetailSuccess(params));
    } catch (error) {
        yield put(updateReviewDetailFailed(error));
        yield put(fetchError(error));
    }
}

export function* watchReviewDetail() {
    yield takeLatest(CREATE_REVIEW_DETAIL, actionCreateReviewDetail);
    yield takeLatest(UPDATE_REVIEW_DETAIL, actionUpdateReviewDetail);
}
