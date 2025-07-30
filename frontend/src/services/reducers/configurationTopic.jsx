import * as topicTypes from "@services/types/configurationTopic";
const initialState = {
  errors: null,
  status: {
    isGetListRequestTypes: false,
    isGetList: false,
    isListEmployee: false,
    isGetListProjectTask: false,
    isGetListProjectInfo: false,
    isLoading: false,
    isGetingList: false,
    isUploadFile: false,
    isSearchUser: false,
    isLoadingTopicName: false,
    isUpdateRequestType:false,
    isGetDetailRequestType:false,
    isGetListAttribute:false,
    isSearchRequestType:false,
  },
  listConfigurationTopic: [],
  dataUpdateRequestType:null,
  listAttributes:[],
  totalRecord:0,
  dataDetailConfigurationTopic:null,
  dataSearchRequestType:[],

};
const statusDefault = {
  isGetListRequestTypes: false,
  isGetListAttribute:false,
  isUpdateRequestType:false,
  isGetDetailRequestType:false,
  isLoading: false,
  isGetList: false,
  isListEmployee: false,
  isGetListProjectTask: false,
  isGetListProjectInfo: false,
  isGetingList: false,
  isUploadFile: false,
  isSearchUser: false,
  isLoadingTopicName: false,
  isSearchRequestType:false,

};
const reducer = (state = initialState, action) => {
  switch (action.type) {
    case topicTypes.FETCH_UPLOAD_FILE_IMPORT_CONFIG: {
      return {
        ...state,
        status: {
          ...statusDefault,
          isUploading: true,
        },
      };
    }
    case topicTypes.FETCH_UPLOAD_FILE_IMPORT_CONFIG_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataUploadFile: data,
        status: {
          ...statusDefault,
          isComplete: true,
          isUploadFile: "success",
        },
      };
    }
    case topicTypes.FETCH_UPLOAD_FILE_IMPORT_CONFIG_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        message: error.MESSAGE,
        reason: error?.reason,
        error_id: error.error_id,
        illegal_records: error?.illegal_records,
        legal_records: error?.legal_records,
        total_records: error?.total_records,
        status: { ...statusDefault, isComplete: true, isUploadFile: "error" },
      };
    }
    case topicTypes.FETCH_DOWNLOAD_ERROR_FILE: {
      return {
        ...state,
        status: {
          ...statusDefault,
          isUploading: true,
        },
      };
    }
    case topicTypes.FETCH_DOWNLOAD_ERROR_FILE_SUCCESS: {
      const { data } = action.payload;
      // console.log(data);
      return {
        ...state,
        // dataUploadFile: data,
        dataDownloadFile: data,
        status: {
          ...statusDefault,
          isComplete: true,
          isUploadFile: "success",
        },
      };
    }
    case topicTypes.FETCH_DOWNLOAD_ERROR_FILE_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        message: error.MESSAGE,
        reason: error?.reason,
        error_id: error.error_id,
        status: { ...statusDefault, isComplete: true, isUploadFile: "error" },
      };
    }
    // get detail
    case topicTypes.FETCH_GET_DETAIL_REQUEST_TYPES: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case topicTypes.FETCH_GET_DETAIL_REQUEST_TYPES_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataDetailConfigurationTopic : data,
        status: {
          isGetDetailRequestType: true,
          isLoading: false
        },
      };
    }
    case topicTypes.FETCH_GET_DETAIL_REQUEST_TYPES_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    // get lisst
    case topicTypes.FETCH_GET_LIST_REQUEST_TYPES: {
      return {
        ...state,
        status: {
          isGetListRequestTypes: true,
          isLoading: true,
        },
      };
    }
    case topicTypes.FETCH_GET_LIST_REQUEST_TYPES_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        listConfigurationTopic: data.DATA,
        totalRecord:data?.total_records,
        status: {
          isGetListRequestTypes: false,
          isLoading: false
        },
      };
    }
    case topicTypes.FETCH_GET_LIST_REQUEST_TYPES_FAILED: {
      const { error } = action.payload;
      // toastFail(error.MESSAGE);
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    case topicTypes.FETCH_SEARCH_TOPIC_NAME: {
      return {
        ...state,
        status: {
          ...statusDefault,
          isLoadingTopicName: true
        }
      };
    }
    case topicTypes.FETCH_SEARCH_TOPIC_NAME_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataTopicNameSearch: data.DATA,
        status: {
          isSearchUser: true,
          isLoadingTopicName: false
        }
      };
    }
    case topicTypes.FETCH_SEARCH_TOPIC_NAME_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault
      };
    }
    case topicTypes.FETCH_UPDATE_LIST_REQUEST_TYPES: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case topicTypes.FETCH_UPDATE_LIST_REQUEST_TYPES_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataUpdateRequestType: data,
        status: {
          isUpdateRequestType:true,
          isLoading: false
        },
      };
    }
    case topicTypes.FETCH_UPDATE_LIST_REQUEST_TYPES_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
    case topicTypes.FETCH_GET_ALL_LIST_ATTRIBUTES: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case topicTypes.FETCH_GET_ALL_LIST_ATTRIBUTES_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        listAttributes: data,
        status: {
          isLoading: false,
          isGetListAttribute:true,
        },
      };
    }
    case topicTypes.FETCH_GET_ALL_LIST_ATTRIBUTES_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }
// search type
    case topicTypes.FETCH_SEARCH_REQUEST_TYPE: {
      return {
        ...state,
        status: {
          isLoading: true,
        },
      };
    }
    case topicTypes.FETCH_SEARCH_REQUEST_TYPE_SUCCESS: {
      const { data } = action.payload;
      return {
        ...state,
        dataSearchRequestType: data.DATA,
        status: {
          isLoading: false,
          isSearchRequestType:true,
        },
      };
    }
    case topicTypes.FETCH_SEARCH_REQUEST_TYPE_FAILED: {
      const { error } = action.payload;
      return {
        ...state,
        errors: error,
        status: statusDefault,
      };
    }

    
    case topicTypes.FETCH_RESET_REQUEST_TYPE:{
      return{
        ...state,
        dataSearchRequestType:[],
        status:statusDefault
      }
    }
    
    case topicTypes.FETCH_RESET_REQUEST_ATTRIBUTES:{
      return{
        ...state,
        listAttributes:[],
        status:statusDefault,
      }
    }
    case topicTypes.FETCH_RESET_ATTRIBUTE:{
      return{
        ...state,
        status:statusDefault,
        listAttributes:[],
      }
    }
    default:
      return state;
  }
};
export default reducer;
