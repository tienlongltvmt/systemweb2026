import { fork } from 'redux-saga/effects';
import { watchCategory } from './category';
import { watchChat } from './chat';
import { watchComment } from './comment';
import { watchCommitment } from './commitment';
import { watchInfo } from './config';
import { watchDashBoard } from './dashboard';
import { watchDepartment } from './department';
import { watchForgot } from './forgot';
import { watchFundCenter } from './fundCenter';
/** login */
import { watchPersonnel } from './personnel';
import { watchProject } from './project';
import { watchReason } from './reason';
import { watchSLA } from './SLA';
import { watchTask } from './task';
import { watchTheme } from './theme';
import { watchUploadFile } from './uploadFile';
import { watchUser } from './user';
import { watchWork } from './work';
import { watchSearch } from './search';
import { watchNotifilcationDb } from './notification';
import { watchReport } from './report';
import { watchUnitCode } from './unitCode';
import { watchConfigTopic } from './configurationTopic';
import { watchMapping } from './mapping';
import { watchScheduleRequest } from './scheduleRequest';
import { watchCommon } from './common';

// noti firebase
import { watchFireBase } from './notiFirebase';
import { watchSocket } from './socket';
import { watchWorkFlow } from './workflow';
import { watchAssignCode } from './assignCode';
import { watchRequest } from './commonJob';
import { watchProjectDashboard } from './projectDashboard';
import { watchHistory } from './history';
import { watchNews } from './news';
import { watchNewsDetail } from './newsDetail';
import { watchVideos } from './videos';
import { watchTargetList } from './targetList';
import { watchPlanList } from './planList';

function* rootSaga() {
    yield fork(watchForgot);
    yield fork(watchUser);
    yield fork(watchDashBoard);
    yield fork(watchPersonnel);
    yield fork(watchWork);
    yield fork(watchInfo);
    yield fork(watchCategory);
    yield fork(watchTheme);
    yield fork(watchUploadFile);
    yield fork(watchSLA);
    yield fork(watchTask);
    yield fork(watchDepartment);
    yield fork(watchProject);
    yield fork(watchReason);
    yield fork(watchCommitment);
    yield fork(watchFundCenter);
    yield fork(watchComment);
    yield fork(watchChat);
    yield fork(watchFireBase);
    yield fork(watchSearch);
    yield fork(watchNotifilcationDb);
    yield fork(watchReport);
    yield fork(watchSocket);
    yield fork(watchUnitCode);
    yield fork(watchWorkFlow);
    yield fork(watchConfigTopic);
    yield fork(watchMapping);
    yield fork(watchAssignCode);
    yield fork(watchRequest);
    yield fork(watchScheduleRequest);
    yield fork(watchRequest);
    yield fork(watchCommon);
    yield fork(watchProjectDashboard);
    yield fork(watchHistory);
    yield fork(watchNews);
    yield fork(watchNewsDetail);
    yield fork(watchVideos);
    yield fork(watchTargetList);
    yield fork(watchPlanList);
    
}

export default rootSaga;
