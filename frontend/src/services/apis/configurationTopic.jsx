import {
  axiosFormDataBodyToAPI,
  axiosBodyToAPI,
} from "@services/axiosServices";
import {
  API_IMPORT_EXCEL_CONFIGURATION_TOPIC,
  API_GET_LIST_REQUEST_TYPES,
  API_DOWNLOAD_ERROR_FILE,
  API_UPDATE_LIST_REQUEST_TYPES,
  API_All_LIST_ATTRIBUTES,
} from "@types/apiEndPoint";
export const uploadFileImportApi = (data) => {
  return axiosFormDataBodyToAPI(
    "POST",
    API_IMPORT_EXCEL_CONFIGURATION_TOPIC,
    data
  );
};
export const downloadErrorFileApi = (data) => {
  return axiosFormDataBodyToAPI(
    "POST",
    API_DOWNLOAD_ERROR_FILE,
    data
  );
};
export const searchApi = (data) => {
    const {modelName,model } = data;
    const modelSearchTmp = model ? model : modelSearch[modelName];
    return axiosBodyToAPI('POST', API_GET_LIST_REQUEST_TYPES, {...data,model:modelSearchTmp});
};
export const getListRequestTypesApi = (data) => {
  return axiosBodyToAPI("POST", API_GET_LIST_REQUEST_TYPES, data);
};
export const getAllListAttributesApi = (data) => {
  return axiosBodyToAPI("POST", API_All_LIST_ATTRIBUTES, data);
};

export const updateListRequestType = (data)=>{
  return axiosBodyToAPI("POST",API_UPDATE_LIST_REQUEST_TYPES,data)
}