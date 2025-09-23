import { axiosBodyToAPI } from '@services/axiosServices';
import {
    API_GET_PLAN_LIST,
} from '@services/types/apiEndPoint';

export const getPlanListApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_PLAN_LIST, data);
};

