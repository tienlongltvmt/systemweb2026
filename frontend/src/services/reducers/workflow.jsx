import * as workFlowType from "@services/types/workflow";

const initialState = {
  errors: null,
  status: {
    isGetListWorkFlow: false,
    isCreateWorkFlow: false,
    isDeleteWorkFlow: false,
    isLoadingGetListWorkFlow: false,
    isLoadingCreateWorkflow:false,
    isLoading: false,
    isComplete: false,
    isGetListStage: false,
    isLoadingGetListStage:false,
    isGetListCategory: false,
    isGetListAttributeByType: false,
    isUpdateActive:false,
  },
  listWorkFlow: [],
  listStage: [],
  listCategoryVersion2: [],
  listAttributeByType: [],
  dataUpdateWorkFlow:null,
};
const statusDefault = {
  isGetListWorkFlow: false,
  isCreateWorkFlow: false,
  isLoadingGetListWorkFlow: false,
  isLoadingGetListStage:false,
  isLoadingCreateWorkflow:false,
  isLoading: false,
  isComplete: false,
  isDeleteWorkFlow: false,
  isGetListCategory: false,
  isGetListAttributeByType: false,
  isUpdateActive:false,
};
const reducer = (state = initialState, action) => {
  switch (action.type) {
    case workFlowType.FETCH_GET_LIST_WORKFLOW: {
      return {
        ...state,
        status: {
          isLoadingGetListWorkFlow: true,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_WORKFLOW_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,

        listWorkFlow: data,
        status: {
          isGetListWorkFlow: true,
          isLoadingGetListWorkFlow: false,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_WORKFLOW_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }

    // Stage
    case workFlowType.FETCH_GET_LIST_STAGE: {
      return {
        ...state,
        status: {
          isLoadingGetListStage:true,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_STAGE_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        listStage: data,
        status: {
          isGetListStage: true,
          isLoadingGetListStage:false,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_STAGE_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }

    //

    case workFlowType.FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        listAttributeByType: data,
        status: {
          isGetListAttributeByType: true,
          isLoading: false,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_ATTRIBUTE_REQUEST_TYPE_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    //
    //list category
    case workFlowType.FETCH_GET_LIST_CATEGORY_V2: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_CATEGORY_V2_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        listCategoryVersion2: data,
        status: {
          isGetListCategory: true,
          isLoading: false,
        },
      };
    }
    case workFlowType.FETCH_GET_LIST_CATEGORY_V2_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    //
    case workFlowType.FETCH_CREATE_WORKFLOW: {
      return {
        ...state,
        status: { ...statusDefault, isLoadingCreateWorkflow: true },
        errors: null,
      };
    }
    case workFlowType.FETCH_CREATE_WORKFLOW_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataUpdateWorkFlow : data,
        status: {
          isCreateWorkFlow: true,
          isLoadingCreateWorkflow: false,
        },
      };
    }
    case workFlowType.FETCH_CREATE_WORKFLOW_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status:statusDefault,
      };
    }

    case workFlowType.FETCH_DELETE_WORKFLOW: {
      return {
        ...state,
        status: { ...statusDefault, isLoading: true },
        errors: null,
      };
    }
    case workFlowType.FETCH_DELETE_WORKFLOW_SUCCESS: {
      return {
        ...state,
        status: {
          isDeleteWorkFlow: true,
          isLoading: false,
        },
      };
    }
    case workFlowType.FETCH_DELETE_WORKFLOW_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    case workFlowType.FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW:{
      return{
        ...state,
        status:{
          ...statusDefault,
          isLoading:true,
        }
      }
    }
    case workFlowType.FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW_SUCCESS:{
      const { data } = action.payload
      return{
        ...state,
        status:{
          ...statusDefault,
          isLoading:false,
          isUpdateActive:true,
        }
      }
    }
    case workFlowType.FETCH_ACTION_UPDATE_ACTIVE_WORKFLOW_FAILED:{
      const { error } = action.payload
      return{
        ...state,
        status:statusDefault,
        errors:error
      }
    }
    case workFlowType.FETCH_ACTION_RESET_WORKFLOW:{
      return{
        ...state,
        status:statusDefault,
        listAttributeByType:[],
        listCategoryVersion2:[],
      }
    }
    case workFlowType.FETCH_SET_NOTIFICATION_CREATE_SUBTASK:{
      return{
          ...state,
          status:{
              ...statusDefault,
              isNotiCreateSubTask:true,
          },
      }
    }
    default:
      return state;
  }
};
export default reducer;
