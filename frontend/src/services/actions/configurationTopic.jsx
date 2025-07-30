import * as topicTypes from "@services/types/configurationTopic";

export const upLoadFileImport = (params, history) => ({
  type: topicTypes.FETCH_UPLOAD_FILE_IMPORT_CONFIG,
  payload: {
    params,
  },
  history,
});

export const upLoadFileSuccess = (params) => ({
  type: topicTypes.FETCH_UPLOAD_FILE_IMPORT_CONFIG_SUCCESS,
  payload: {
    data: params,
  },
});

export const upLoadFileFailed = (error) => ({
  type: topicTypes.FETCH_UPLOAD_FILE_IMPORT_CONFIG_FAILED,
  payload: {
    error,
  },
});

export const downloadErrorFile = (params, history) => ({
  type: topicTypes.FETCH_DOWNLOAD_ERROR_FILE,
  payload: {
    params,
  },
  history,
});

export const downloadErrorFileSuccess = (params) => ({
  type: topicTypes.FETCH_DOWNLOAD_ERROR_FILE_SUCCESS,
  payload: {
    data: params,
  },
});

export const downloadErrorFileFailed = (error) => ({
  type: topicTypes.FETCH_DOWNLOAD_ERROR_FILE_FAILED,
  payload: {
    error,
  },
});

export const getListRequestTypes = (params, history) => ({
  type: topicTypes.FETCH_GET_LIST_REQUEST_TYPES,
  payload: {
    params,
  },
  history,
});

export const getListRequestTypesSuccess = (params) => ({
  type: topicTypes.FETCH_GET_LIST_REQUEST_TYPES_SUCCESS,
  payload: {
    data: params,
  },
});

export const getListRequestTypesFailed = (error) => ({
  type: topicTypes.FETCH_GET_LIST_REQUEST_TYPES_FAILED,
  payload: {
    error,
  },
});

export const searchTopicName = (params) => 
    ({
      type: topicTypes.FETCH_SEARCH_TOPIC_NAME,
      payload: {
        params,
      },
    });

export const searchTopicNameSuccess = (params) => ({
    type: topicTypes.FETCH_SEARCH_TOPIC_NAME_SUCCESS,
    payload: {
        data: params,
    },
});

export const searchTopicNameFailed = (error) => ({
    type: topicTypes.FETCH_SEARCH_TOPIC_NAME_FAILED,
    payload: {
        error,
    },
});


export const updateListRequestTypes = (params, history) => ({
  type: topicTypes.FETCH_UPDATE_LIST_REQUEST_TYPES,
  payload: {
    params,
  },
  history,
});

export const updateListRequestTypesSuccess = (params) => ({
  type: topicTypes.FETCH_UPDATE_LIST_REQUEST_TYPES_SUCCESS,
  payload: {
    data: params,
  },
});

export const updateListRequestTypesFailed = (error) => ({
  type: topicTypes.FETCH_UPDATE_LIST_REQUEST_TYPES_FAILED,
  payload: {
    error,
  },
});


export const getAllListAttributes = (params, history) => ({
  type: topicTypes.FETCH_GET_ALL_LIST_ATTRIBUTES,
  payload: {
    params,
  },
  history,
});

export const getAllListAttributesSuccess = (params) => ({
  type: topicTypes.FETCH_GET_ALL_LIST_ATTRIBUTES_SUCCESS,
  payload: {
    data: params,
  },
});

export const getAllListAttributesFailed = (error) => ({
  type: topicTypes.FETCH_GET_ALL_LIST_ATTRIBUTES_FAILED,
  payload: {
    error,
  },
});


export const getDetailRequestType = (params, history) => ({
  type: topicTypes.FETCH_GET_DETAIL_REQUEST_TYPES,
  payload: {
    params,
  },
  history,
});

export const getDetailRequestTypeSuccess = (params) => ({
  type: topicTypes.FETCH_GET_DETAIL_REQUEST_TYPES_SUCCESS,
  payload: {
    data: params,
  },
});

export const getDetailRequestTypeFailed = (error) => ({
  type: topicTypes.FETCH_GET_DETAIL_REQUEST_TYPES_FAILED,
  payload: {
    error,
  },
});

export const actionSearch = (params, history) => ({
  type: topicTypes.FETCH_SEARCH_REQUEST_TYPE,
  payload: {
    params,
  },
  history,
});

export const actionSearchSuccess = (params) => ({
  type: topicTypes.FETCH_SEARCH_REQUEST_TYPE_SUCCESS,
  payload: {
    data: params,
  },
});

export const actionSearchFailed = (error) => ({
  type: topicTypes.FETCH_SEARCH_REQUEST_TYPE_FAILED,
  payload: {
    error,
  },
});

export const resetListAttributes = (params) =>({
  type: topicTypes.FETCH_RESET_REQUEST_ATTRIBUTES,
  payload:{
    params,
  }
})

export const resetListTypeSearch = (params)=>(
  {
    type:topicTypes.FETCH_RESET_REQUEST_TYPE,
    payload:{
      params
    }
  }
)

export const resetListAllAttribute = (params) =>({
  type:topicTypes.FETCH_RESET_ATTRIBUTE,
  payload:{
    params
  }
})