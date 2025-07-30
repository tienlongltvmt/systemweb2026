import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_CONFIG_INFO , API_FETCH_GET_IMPACT_URGENCY_ATTRIBUTE_CONFIG, API_GET_DEADLINE, API_GET_SERVICE_INFO} from '@types/apiEndPoint';
export const getConfigInfoApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_CONFIG_INFO, data);
};
export const getUrgencyConfigApi = (data) => {
    return axiosBodyToAPI('POST', API_FETCH_GET_IMPACT_URGENCY_ATTRIBUTE_CONFIG, data);
};

export const getDeadLineApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_DEADLINE, data);
};

export const getServiceInfoApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_SERVICE_INFO, data);
};