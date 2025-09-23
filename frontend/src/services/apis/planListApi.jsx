import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_PLAN_LIST,
    API_GET_UNIT_LIST,
    API_EXPORT_EXCEL_PLAN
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

