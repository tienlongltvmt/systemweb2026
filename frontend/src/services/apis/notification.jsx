import { axiosBodyToAPI } from '@services/axiosServices';
import { API_LIST_NOTI , API_READ_NOTI} from '@types/apiEndPoint';
export const getListNotificaltionApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_NOTI, data);
};
export const getReadNotificaltionApi = (data) => {
    return axiosBodyToAPI('POST', API_READ_NOTI, data);
};