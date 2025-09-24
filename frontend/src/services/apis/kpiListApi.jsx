import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_KPI_LIST,
    API_GET_UNIT_LIST,
    API_EXPORT_EXCEL_KPI,
    API_GET_DETAIL_KPI_LIST,
    API_GET_DELETE_KPI_LIST
} from '@services/types/apiEndPoint';

export const getKpiListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_KPI_LIST, data);
};

export const getListUnitApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_UNIT_LIST, data);
};

export const exportExcelApi = (data) => {
    return axiosBodyToAPI('POST', API_EXPORT_EXCEL_KPI, data);
};

//detail target
export const getDetailKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DETAIL_KPI_LIST, data);
};

//DELETE TARGET
export const deleteKpiApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DELETE_KPI_LIST, data);
};
