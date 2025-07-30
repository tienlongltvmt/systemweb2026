import * as workFlowType from "@services/types/workflow";
export const getListWorkFlowAction = (params, history) => ({
  type: workFlowType.FETCH_GET_LIST_WORKFLOW,
  payload: {
    params,
  },
  history,
});

export const getListWorkFlowActionSuccess = (params) => ({
  type: workFlowType.FETCH_GET_LIST_WORKFLOW_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListWorkFlowActionFailed = (error) => ({
  type: workFlowType.FETCH_GET_LIST_WORKFLOW_FAILED,
  payload: {
    error,
  },
});

export const createListWorkFlowAction = (params, history) => ({
  type: workFlowType.FETCH_CREATE_WORKFLOW,
  payload: {
    params,
  },
  history,
});

export const createListWorkFlowActionSuccess = (params) => ({
  type: workFlowType.FETCH_CREATE_WORKFLOW_SUCCESS,
  payload: {
    data: params,
  },
});

export const createListWorkFlowActionFailed = (error) => ({
  type: workFlowType.FETCH_CREATE_WORKFLOW_FAILED,
  payload: {
    error,
  },
});

export const deleteWorkFlowAction = (params, history) => ({
  type: workFlowType.FETCH_DELETE_WORKFLOW,
  payload: {
    params,
  },
  history,
});

export const deleteWorkFlowActionSuccess = (params) => ({
  type: workFlowType.FETCH_DELETE_WORKFLOW_SUCCESS,
  payload: {
    data: params,
  },
});

export const deleteWorkFlowActionFailed = (error) => ({
  type: workFlowType.FETCH_DELETE_WORKFLOW_FAILED,
  payload: {
    error,
  },
});

export const getListStageAction = (params, history) => ({
  type: workFlowType.FETCH_GET_LIST_STAGE,
  payload: {
    params,
  },
  history,
});

export const getListStageActionSuccess = (params) => ({
  type: workFlowType.FETCH_GET_LIST_STAGE_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListStageActionFailed = (error) => ({
  type: workFlowType.FETCH_GET_LIST_STAGE_FAILED,
  payload: {
    error,
  },
});

export const getListCategoryV2 = (params, history) => ({
  type: workFlowType.FETCH_GET_LIST_CATEGORY_V2,
  payload: {
    params,
  },
  history,
});

export const getListCategoryV2Success = (params) => ({
  type: workFlowType.FETCH_GET_LIST_CATEGORY_V2_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListCategoryV2Failed = (error) => ({
  type: workFlowType.FETCH_GET_LIST_CATEGORY_V2_FAILED,
  payload: {
    error,
  },
});

export const getListAttributeByType = (params, history) => ({
  type: workFlowType.FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE,
  payload: {
    params,
  },
  history,
});

export const getListAttributeByTypeSuccess = (params) => ({
  type: workFlowType.FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListAttributeByTypeFailed = (error) => ({
  type: workFlowType.FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE_FAILED,
  payload: {
    error,
  },
});

export const actionUpdateActiveWorkFlow = (params) =>({
  type: workFlowType.FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW,
  payload:{
    params
  }
})
export const actionUpdateActiveWorkFlowSuccess = (params) =>({
  type: workFlowType.FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW_SUCCESS,
  payload:{
    data:params
  }
})
export const actionUpdateActiveWorkFlowFailed = (error) =>({
  type: workFlowType.FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW_FAILED,
  payload:{
    error:error,
  }
})

export const actionResetWorkflow = (params) =>({
  type:workFlowType.FETCH_ACTION_RESET_WORKFLOW,
  payload:{}
})

export const actionNotifyCreateSubTask = payload =>({
  type:workFlowType.FETCH_SET_NOTIFICATION_CREATE_SUBTASK,
  payload:{
      payload,
  }
})