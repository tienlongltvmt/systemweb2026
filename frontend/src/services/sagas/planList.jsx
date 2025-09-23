import { toastSuccess, toastFail } from '@commons/utils';
import { fetchError } from '@services/actions/common';
import {
    getPlanListFailed,
    getPlanListSuccess,
    
} from '@services/actions/planList';
import {
    getPlanListApi,
} from '@services/apis/planListApi';
import {
    FETCH_PLAN_LIST,
} from '@services/types/planList';
import { call, put, takeLatest } from 'redux-saga/effects';


//TargetList
function* actionGetPlanList(action) {
    try {
        const { params } = action.payload;
        const response = yield call(getPlanListApi, params);
        const { status, data } = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getPlanListSuccess(data.result));
            } else {
                yield put(getPlanListFailed(data.result));
                yield put(fetchError(data.result));
            }
        }
    } catch (error) {
        yield put(fetchError(error));
    }
}


export function* watchPlanList() {
    yield takeLatest(FETCH_PLAN_LIST, actionGetPlanList);
}
