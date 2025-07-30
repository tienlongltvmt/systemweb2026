import { axiosBodyToAPI } from "@services/axiosServices";
import {
  API_GET_LIST_DEPARTMENTV2,
  API_GET_LIST_EMPLOYEEV2,
  API_DELETE_ASSIGN_CODE,
  API_GET_LIST_CODE,
  API_UPDATE_ASSIGNMENT_CODE
} from "@types/apiEndPoint";

export const getListDepartmentApi = (data) => {
  return axiosBodyToAPI("POST", API_GET_LIST_DEPARTMENTV2, data);
};

export const getListEmployeeApi = (data) => {
  return axiosBodyToAPI("POST", API_GET_LIST_EMPLOYEEV2, data);
}

export const getListCodeApi = (data) => {
  return axiosBodyToAPI("POST", API_GET_LIST_CODE, data);
}

export const deleteAssignCode = (data) => {
  return axiosBodyToAPI("POST", API_DELETE_ASSIGN_CODE, data);
}

export const updateAssignmentCode = (data) => {
  return axiosBodyToAPI("POST",API_UPDATE_ASSIGNMENT_CODE,data);
}