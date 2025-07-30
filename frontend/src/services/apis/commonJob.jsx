import { modelSearch } from "@constants/defaultValue";
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_REQUEST_REQUEST } from "@services/types/apiEndPoint";

export const requestApi = (data) => {
    const {modelName,model } = data;
    const modelSearchTmp = model ? model : modelSearch[modelName];
    return axiosBodyToAPI('POST', API_REQUEST_REQUEST, {...data,model:modelSearchTmp});
};