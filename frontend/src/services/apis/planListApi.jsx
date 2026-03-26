import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_PLAN_LIST,
    API_GET_UNIT_LIST,
    API_EXPORT_EXCEL_PLAN,
    API_GET_DETAIL_PLAN_LIST,
    API_GET_DELETE_PLAN_LIST,
    API_GET_OBJECTIVE_MONTH_ITEM_DETAIL,
    API_ADD_PLAN,
    API_UPDATE_PLAN,
    API_CREATE_NEW_VERSION_PLAN,
    API_TREE_LIST_PLAN,
    API_CLONE_PLAN,
    API_GET_KPI_LIST_PLAN,
    API_KPI_FOLLOW_PLAN,
    API_GET_WORK_LIST,
    API_UPDATE_REQUEST,
    API_DELETE_JOBS,
    API_CREATE_REQUEST,
    API_CHECK_CREATE_PLAN,
    API_GET_MONTHLY_PERIOD_LIST,
    API_GET_YEARLY_PERIOD_LIST,
    API_GET_ALL_OBJECTIVE,
} from '@services/types/apiEndPoint';

export const getPlanListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_PLAN_LIST, data);
};

export const getListUnitApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_UNIT_LIST, data);
};

export const exportExcelApi = (data) => {
    return axiosBodyToAPI('POST', API_EXPORT_EXCEL_PLAN, data);
};

//detail target
export const getDetailPlanApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL_PLAN_LIST, data);
};

//DELETE TARGET
export const deletePlanApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DELETE_PLAN_LIST, data);
};

// Chi tiết mục tiêu trong tháng
export const fetchObjectiveMonthItemDetail = (data) => {
    return axiosBodyToAPI('POST', API_GET_OBJECTIVE_MONTH_ITEM_DETAIL, data);
};
//DELETE plan
export const addPlanApi = (data) => {
    return axiosBodyToAPI('POST', API_ADD_PLAN, data);
};

//UPDATE plan
export const updatePlanApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_PLAN, data);
};

//CREATE NEW VERSION plan
export const createNewVersionPlanApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_NEW_VERSION_PLAN, data);
};

//search plan
export const treeListPlanApi = (data) => {
    return axiosBodyToAPI('POST', API_TREE_LIST_PLAN, data);
};

// Lấy danh sách mục tiêu cho các kỳ kế hoạch khác
export const getAllObjectivePlanMonthMainApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_ALL_OBJECTIVE, data);
};

//clone plan
export const clonePlanApi = (data) => {
    return axiosBodyToAPI('POST', API_CLONE_PLAN, data);
};

//kpi plan
export const getKpiListPlanApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_KPI_LIST_PLAN, data);
};

//kpi follow
export const getKpiFollowApi = (data) => {
    return axiosBodyToAPI('POST', API_KPI_FOLLOW_PLAN, data);
};

//GET WORK
export const getWorkListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_WORK_LIST, data);
};

//update request
export const updateRequestApi = (data) => {
    return axiosBodyToAPI('POST', API_UPDATE_REQUEST, data);
};

//delete Jobs
export const deleteJobsApi = (data) => {
    return axiosBodyToAPI('POST', API_DELETE_JOBS, data);
};

//create request
export const createRequestApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_REQUEST, data);
};

//check create plan
export const checkCreatePlanApi = (data) => {
    return axiosBodyToAPI('POST', API_CHECK_CREATE_PLAN, data);
};

//get yearly period list
export const getYearlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_YEARLY_PERIOD_LIST, data);
};

//get monthly period list
export const getMonthlyPeriodListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_MONTHLY_PERIOD_LIST, data);
};
