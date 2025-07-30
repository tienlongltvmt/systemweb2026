import * as assignCodeType from '@services/types/assignCode';
export const getListDepartmentAction = (params, history) => ({
  type: assignCodeType.FETCH_GET_LIST_DEPARTMENTV2,
  payload: {
    params,
  },
  history,
});

export const getListDepartmentActionSuccess = (params) => ({
  type: assignCodeType.FETCH_GET_LIST_DEPARTMENTV2_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListDepartmentActionFailed = (error) => ({
  type: assignCodeType.FETCH_GET_LIST_DEPARTMENTV2_FAILED,
  payload: {
    error,
  },
});

export const getListEmployeeAction = (params, history) => ({
  type: assignCodeType.FETCH_GET_LIST_EMPLOYEEV2,
  payload: {
    params,
  },
  history,
});

export const getListEmployeeActionSuccess = (params) => ({
  type: assignCodeType.FETCH_GET_LIST_EMPLOYEEV2_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListEmployeeActionFailed = (error) => ({
  type: assignCodeType.FETCH_GET_LIST_EMPLOYEEV2_FAILED,
  payload: {
    error,
  },
});

export const getListCodeAction = (params, history) => ({
  type: assignCodeType.FETCH_GET_LIST_CODE,
  payload: {
    params,
  },
  history,
});

export const getListCodeActionSuccess = (params) => ({
  type: assignCodeType.FETCH_GET_LIST_CODE_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListCodeActionFailed = (error) => ({
  type: assignCodeType.FETCH_GET_LIST_CODE_FAILED,
  payload: {
    error,
  },
});

export const searchListCodeAction = (params, history) => ({
  type: assignCodeType.FETCH_SEARCH_LIST_CODE,
  payload: {
    params,
  },
  history,
});

export const searchListCodeActionSuccess = (params) => ({
  type: assignCodeType.FETCH_SEARCH_LIST_CODE_SUCCESS,
  payload: {
    data: params,
  },
});

export const searchListCodeActionFailed = (error) => ({
  type: assignCodeType.FETCH_SEARCH_LIST_CODE_FAILED,
  payload: {
    error,
  },
});





export const deleteAssignCodeAction = (params, history) => ({
  type: assignCodeType.FETCH_DELETE_ASSIGN_CODE,
  payload: {
    params,
  },
  history,
});

export const deleteAssignCodeActionSuccess = (params) => ({
  type: assignCodeType.FETCH_DELETE_ASSIGN_CODE_SUCCESS,
  payload: {
    data: params,
  },
});

export const deleteAssignCodeActionFailed = (error) => ({
  type: assignCodeType.FETCH_DELETE_ASSIGN_CODE_FAILED,
  payload: {
    error,
  },
});


export const actionRestSearchCode = (params) =>({
  type:assignCodeType.FETCH_RESET_SEARCH_CODE,
  payload:{
    params
  }
})

export const actionSearchListDepartment = (params)=>({
  type: assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT,
  payload: {
    params,
  },
  history,
})
export const actionSearchListDepartmentSuccess = (params)=>({
  type: assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_SUCCESS,
  payload: {
    data :params,
  },
})
export const actionSearchListDepartmentFailed = (error)=>({
  type: assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_FAILED,
  payload: {
    error,
  },
})

export const actionResetSearchDepartment = (params) =>({
  type:assignCodeType.FETCH_RESET_SEARCH_DEPARTMENT_V2,
  payload:{
    params
  }
})
export const actionGetListDepartmentInStage = (params) =>({
  type:assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE,
  payload:{
    params
  }
})
export const actionGetListDepartmentInStageSucess = (params) =>({
  type:assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE_SUCCESS,
  payload:{
    data:params
  }
})
export const actionGetListDepartmentInStageFailed = (params) =>({
  type: assignCodeType.FETCH_SEARCH_LIST_DEPARTMENT_IN_STAGE_FAILED,
  payload: {
    error,
  }
})