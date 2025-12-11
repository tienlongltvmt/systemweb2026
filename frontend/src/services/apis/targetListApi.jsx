import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_ADD_TARGET_FOR_MONTH,
    API_ADD_TARGET_TREE,
    API_APPLY_WITH_MONTH,
    API_DELETE_TARGET_LIST,
    API_GET_DETAIL_TARGET_LIST,
    API_GET_POSSITION_LIST,
    API_GET_TARGET_LIST,
    API_GET_UNIT_LIST,
    API_SEARCH_TARGET_TREE,
    API_SUBMIT_TARGET,
    API_GET_TARGET_YEAR_BY_REQUEST_TYPE,
    API_GET_CHILD_TARGET,
    API_CREATE_OBJECTIVE,
    API_UPDATE_OBJECTIVE,
    API_CREATE_NEW_VERSION,
    API_GET_TARGET_MONTH,
    API_GET_CLONE_TARGET,
    API_EXPORT_EXCEL_TARGET,
    API_SEARCH_TARGET_YEAR,
    API_CREATE_REQUEST_TARGET,
    API_CHECK_CREATE_OBJECTIVE,
    API_GET_MONTHLY_PERIOD_LIST,
    API_SUBMIT_OBJECTIVE_REQUEST,
    API_GET_YEARLY_PERIOD_LIST,
} from '@services/types/apiEndPoint';

export const getListUnitApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_UNIT_LIST, data);
};

export const getListPossitionApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_POSSITION_LIST, data);
};

export const getTargetListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_TARGET_LIST, data);
};

export const getSearchTargetTreeApi = (data) => {
    return axiosBodyToAPI('POST', API_SEARCH_TARGET_TREE, data);
};

//them moi muc tieu nam
export const getAddTargetTreeApi = (data) => {
    return axiosBodyToAPI('POST', API_ADD_TARGET_TREE, data);
};

//detail target
export const getDetailTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL_TARGET_LIST, data);
};

//DELETE TARGET
export const deleteTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_DELETE_TARGET_LIST, data);
};
// API_GET_CHILD_TARGET
export const getChildTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_CHILD_TARGET, data);
};

export const applyWithMonthApi = (data) => {
    return axiosBodyToAPI('POST', API_APPLY_WITH_MONTH, data);
};
export const addTargetForMonthApi = (data) => {
    return axiosBodyToAPI('POST', API_ADD_TARGET_FOR_MONTH, data);
};
export const submitTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_SUBMIT_TARGET, data);
};
//
export const getObjectiveYearByRequestType = (data) => {
    return axiosBodyToAPI('POST', API_GET_TARGET_YEAR_BY_REQUEST_TYPE, data);
};

export const createObjectiveApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_OBJECTIVE, data);
};

export const updateObjectiveApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_OBJECTIVE, data);
};

export const createNewVersionApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_NEW_VERSION, data);
};

//GET TARGET MONTH
export const getTargetMonthApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_TARGET_MONTH, data);
};

//API_GET_CLONE_TARGET
export const getCloneTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_CLONE_TARGET, data);
};

//API_EXPORT_EXCEL_TARGET
export const exportExcelApiTarget = (data) => {
    return axiosBodyToAPI('POST', API_EXPORT_EXCEL_TARGET, data);
};

//API_SEARCH_TARGET_YEAR
export const searchTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_SEARCH_TARGET_YEAR, data);
};

//API_CREATE_REQUEST_TARGET
export const craeteRequestTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_REQUEST_TARGET, data);
};

//API_CHECK_CREATE_OBJECTIVE
export const checkCreateObjectiveApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_OBJECTIVE, data);
};

//API_GET_MONTHLY_PERIOD_LIST
export const getMonthlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_MONTHLY_PERIOD_LIST, data);
};

//API_SUBMIT_OBJECTIVE_REQUEST
export const submitObjectiveRequestApi = (data) => {
    return axiosBodyToAPI('POST', API_SUBMIT_OBJECTIVE_REQUEST, data);
};

//API_GET_YEARLY_PERIOD_LIST
export const getYearlyPeriodListTargetApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_YEARLY_PERIOD_LIST, data);
};