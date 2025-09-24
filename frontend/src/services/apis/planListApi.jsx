import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_PLAN_LIST,
    API_GET_UNIT_LIST,
    API_EXPORT_EXCEL_PLAN,
    API_GET_DETAIL_PLAN_LIST,
    API_GET_DELETE_PLAN_LIST,
    API_GET_OBJECTIVE_MONTH_ITEM_DETAIL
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