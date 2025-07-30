import {
    API_FORGOT,
} from '@types/apiEndPoint';
import { axiosBodyToAPI } from '@services/axiosServices';

/** forgot */
export const forgotApi = (data) => {
    return axiosBodyToAPI('POST', API_FORGOT, data);
};