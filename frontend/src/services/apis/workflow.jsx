import { axiosBodyToAPI } from "@services/axiosServices";
import {
  API_CRETAE_WORKFLOW,
  API_GET_LIST_WORKFLOW,
  API_DELETE_WORKFLOW,
  API_GET_LIST_STAGE,
  API_GET_CATEGORY_LIST_V2,
  API_GET_ATTRIBUTE_BY_REQUEST_TYPE,
  API_UPDATE_ACTIVE_WORKFLOW
} from "@types/apiEndPoint";

export const getListWorkFlowApi = (data) => {
  return axiosBodyToAPI("POST", API_GET_LIST_WORKFLOW, data);
};

export const createWorkFlowApi = (data) => {
  return axiosBodyToAPI("POST", API_CRETAE_WORKFLOW, data);
};

export const deleteWorkFlow = (data) => {
  return axiosBodyToAPI("POST", API_DELETE_WORKFLOW, data);
};

export const getListStage = (data) => {
  return axiosBodyToAPI("POST", API_GET_LIST_STAGE, data);
};

export const getListCategoryV2 = (data) => {
  return axiosBodyToAPI("POST", API_GET_CATEGORY_LIST_V2, data);
};

export const getListAttributeByType = (data) => {
  return axiosBodyToAPI("POST", API_GET_ATTRIBUTE_BY_REQUEST_TYPE, data);
};

export const updateActiveWorkflowApi = (data) => {
  return axiosBodyToAPI("POST", API_UPDATE_ACTIVE_WORKFLOW, data);
}