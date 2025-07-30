import * as getListMapping from '@types/mapping';
export const getListMappingAction = (params, history) => ({
    type: getListMapping.FETCH_GET_LIST_MAPPING,
    payload: {
        params,
    },
    history,
});

export const getListMappingActionSuccess = (params) => ({
    type: getListMapping.FETCH_GET_LIST_MAPPING_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListMappingActionFail = (params) => ({
    type: getListMapping.FETCH_GET_LIST_MAPPING_FAILED,
    payload: {
        data: params,
    },
});
// update mapping
export const updateActiveMapping = (params, history) => ({
    type: getListMapping.FETCH_UPDATE_ACTIVE_MAPPING,
    payload: {
        params,
    },
    history,
});

export const updateActiveMappingSuccess = (params) => ({
    type: getListMapping.FETCH_UPDATE_ACTIVE_MAPPING_SUCCESS,
    payload: {
        data: params,
    },
});

export const updateActiveMappingFailed = (params) => ({
    type: getListMapping.FETCH_UPDATE_ACTIVE_MAPPING_FAILED,
    payload: {
        data: params,
    },
});


export const deleteMappingAction = (params, history) => ({
    type: getListMapping.FETCH_DELETE_MAPPING,
    payload: {
      params,
    },
    history,
  });
  
  export const deleteMappingActionSuccess = (params) => ({
    type: getListMapping.FETCH_DELETE_MAPPING_SUCCESS,
    payload: {
      data: params,
    },
  });
  
  export const deleteMappingActionFailed = (error) => ({
    type: getListMapping.FETCH_DELETE_MAPPING_FAILED,
    payload: {
      error,
    },
  });