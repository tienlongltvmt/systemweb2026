import { axiosBodyToAPI, axiosFormDataBodyToAPI } from '@services/axiosServices';
import { API_IMPORT_EXCEL_MAPPING, API_GET_LIST_MAPPING, API_DOWNLOAD_IMPORT_EXCEL ,API_UPDATE_ACTIVE_MAPPING,API_DELETE_MAPPING} from '@types/apiEndPoint';
export const uploadFileMappingApi = (data) => {
    return axiosFormDataBodyToAPI('POST', API_IMPORT_EXCEL_MAPPING, data);
};

export const getListMapping = (data) => {
    return axiosBodyToAPI('POST', API_GET_LIST_MAPPING, data);
};

export const DownloadImportExcel = (data) => {
    return axiosFormDataBodyToAPI('POST', API_DOWNLOAD_IMPORT_EXCEL, data);
};

export const updateActiveMapping = (data) =>{
    return axiosBodyToAPI('POST',API_UPDATE_ACTIVE_MAPPING,data)
}

export const deleteMapping = (data) => {
    return axiosBodyToAPI("POST", API_DELETE_MAPPING, data);
  };
  