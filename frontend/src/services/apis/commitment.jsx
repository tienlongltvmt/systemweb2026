import { axiosBodyToAPI } from '@services/axiosServices';
import { API_GET_LIST_COMMITMENT } from '@types/apiEndPoint';
export const getListCommitmentApi = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_COMMITMENT, data);
};