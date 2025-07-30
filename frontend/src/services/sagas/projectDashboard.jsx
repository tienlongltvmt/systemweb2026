import { getDepartmentAPI , getDashboardAPI,getTableDashboardAPI , updateTableDashboardAPI } from '@services/apis/projectDashboard';
import { 
    getDepartmentSuccess,
    getDepartmentFailed,
    getDashboardSuccess,
    getDashboardFailed,
    updateStatisticalTableSuccess,
    updateStatisticalTableFailed,
} from '@services/actions/projectDashboard';
import * as projectDashboardTypes from '@types/projectDashboard';

import { call,put,all,takeLatest } from 'redux-saga/effects';
function* actionGetAllDepartment (action) {
    try {
        const { payload } = action;
        const response= yield call(getDepartmentAPI, payload);
        const {status, data} =response;
        if(status === 200) {
            if(data && data.result.RESULT === 'SUCCESS'){
                yield put(getDepartmentSuccess(data.result.DATA?.records))
            }
            else{
                yield put(getDepartmentFailed(data.result.RESULT || 'Failed'))
            }
        }
    }
    catch(error){
        yield put(getDepartmentFailed(data.result.RESULT || 'Failed'))
    }
}
function* actionGetDashboard (action) {
    try {
        const { payload } = action;
        // fix params call apis
        const payloadTable= {
            login:payload.login,
            params: {
                ...payload.params,
                page: 1,
                limit: 10,
            }
        }
        const [responseDashboard, responseTable]= yield all([call(getDashboardAPI, payload), call(getTableDashboardAPI, payloadTable)]);
        const {status : statusDashboard,data: dataDashboard} =responseDashboard;
        const {status :statusTable,data: dataTable} =responseTable;
        if(statusDashboard === 200 && statusTable === 200) {
            if(dataDashboard && dataDashboard.result.RESULT === 'SUCCESS' && dataTable && dataTable.result.RESULT === 'SUCCESS'){
                yield put(getDashboardSuccess({...dataDashboard.result.DATA,statistical_table: dataTable.result.DATA}))
            }
            else{
                yield put(getDashboardFailed(data.result.RESULT || 'Failed'))
            }
        }
        else{
            yield put(getDashboardFailed(data.result.RESULT || 'Failed'))
        }
    }
    catch(error){
        yield put(getDashboardFailed(error))
    }
}
function* updateStatisticalTable (action) {
    try {
        const { payload } = action;
        const response= yield call(updateTableDashboardAPI, payload);
        const {status, data} =response;
        if(status === 200) {
            if(data && data.result.RESULT === 'SUCCESS'){
                yield put(updateStatisticalTableSuccess(data.result.DATA))
            }
            else{
                yield put(updateStatisticalTableFailed(data.result.RESULT || 'Failed'))
            }
        }
        else{
            yield put(updateStatisticalTableFailed(data.result.RESULT || 'Failed'))
        }
    }
    catch(error){
        yield put(updateStatisticalTableFailed(error))
    }
}
export function* watchProjectDashboard(){
    yield all([takeLatest(projectDashboardTypes.FETCH_GET_ALL_DEPARTMENT, actionGetAllDepartment), takeLatest(projectDashboardTypes.UPDATE_TABLE_PROJECT_DASHBOARD, updateStatisticalTable), takeLatest(projectDashboardTypes.FETCH_SEARCH_DATA_DASHBOARD, actionGetDashboard)]);
}