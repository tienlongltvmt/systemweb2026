import { combineReducers } from 'redux';
import * as resetInitialTypes from '@constants/resetInitial';
// import uiReducer from './ui';
import forgotReducer from './forgot';
import userReducer from './user';
import dashboardReducer from './dashboard';
import personnelReducer from './personnel';
import workReducer from './work';
import configReducer from './config';
import categoryReducer from './category';
import themeReducer from './theme';
import fileReducer from './uploadFile';
import SLAReducer from './SLA';
import taskReducer from './task';
import departmentReducer from './department';
import projectReducer from './project';
import reasonReducer from './reason';
import commitmentReducer from './commitment';
import fundCenterReducer from './fundCenter';
import commentReducer from './comment';
import chatReducer from './chat';
import notiFireBaseReducer from './notiFirebase';
import uploadFileReducer from './uploadFile';
import searchReducer from './search';
import notiDBReducer from './notification';
import reportReducer from './report';
import socketReducer from './socket';
import unitCodeReducer from './unitCode';
import workFlowReducer from './workflow';
import ConfigTopicReducer from './configurationTopic';
import MappingReducer from './mapping';
import assignCodeReducer from './assignCode';
import scheduleRequestReducer from './scheduleRequest';
import commonReducer from './common';
import projectDashboardReducer from './projectDashboard';
import historyReducer from './history';
import settingCommonReducer from './settingCommon';
import newsReducer from './news';
import newsDetailReducer from './newsDetail';
import videosReducer from './videos';
import targetListReducer from './targetList';
import planListReducer from './planList';
import kpiListReducer from './kpiList';
import teamLeaderReducer from './teamLeaderReducer';
import employeeAssignConfigReducer from './employeeAssignConfig';
import reviewDetailReducer from './reviewDetail';
import requestAssignReducer from './requestAssign';

const reducer = combineReducers({
    forgot: forgotReducer,
    user: userReducer,
    dashboard: dashboardReducer,
    personnel: personnelReducer,
    work: workReducer,
    config: configReducer,
    category: categoryReducer,
    theme: themeReducer,
    file: fileReducer,
    SLA: SLAReducer,
    task: taskReducer,
    department: departmentReducer,
    project: projectReducer,
    reason: reasonReducer,
    commitment: commitmentReducer,
    fundCenter: fundCenterReducer,
    comment: commentReducer,
    chat: chatReducer,
    notiFireBase: notiFireBaseReducer,
    uploadFile: uploadFileReducer,
    search: searchReducer,
    notification: notiDBReducer,
    report: reportReducer,
    socket: socketReducer,
    unitCode: unitCodeReducer,
    workFlow: workFlowReducer,
    configTopic: ConfigTopicReducer,
    mapping: MappingReducer,
    assignCode: assignCodeReducer,
    scheduleRequest: scheduleRequestReducer,
    common: commonReducer,
    projectDashboard: projectDashboardReducer,
    history: historyReducer,
    settingCommon: settingCommonReducer,
    news: newsReducer,
    newsDetail: newsDetailReducer,
    videos: videosReducer,
    targetList: targetListReducer,
    planList: planListReducer,
    kpiList: kpiListReducer,
    teamLeader: teamLeaderReducer,
    employeeAssignConfig: employeeAssignConfigReducer,
    reviewDetail: reviewDetailReducer,
    requestAssign: requestAssignReducer
});

const rootReducer = (state, action) => {
    let stateTemp = state;
    if (action.type === 'CLEAN_REDUCER') {
        stateTemp = undefined;
    }
    return reducer(stateTemp, action);
};

export default rootReducer;
