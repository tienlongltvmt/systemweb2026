import { axiosBodyToAPI,axiosBodyToAPIAruze } from '@services/axiosServices';
import {
    API_FIRE_BASE_ODDO
} from '@types/apiEndPoint';
export const notiFirebase = (data) => {
    return axiosBodyToAPI('POST', API_FIRE_BASE_ODDO, data,true,true);
};