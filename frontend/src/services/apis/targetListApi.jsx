import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_POSSITION_LIST,
    API_GET_TARGET_LIST,
    API_GET_UNIT_LIST,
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
