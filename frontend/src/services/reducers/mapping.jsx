
import * as mappingTypes from '@types/mapping';
import { toastSuccess, toastFail } from '@commons/utils';

const initialState = {
    errors: null,
    status: {
        isUploadFile: false,
        isUploading: false,
        isComplete: false,
        isUpdateActive:false,
        isDeleteMapping: false,
    },
    dataListMapping: [],
    dataSuccessUpdateActive:[],
};
const statusDefault = {
    isUploadFile: false,
    isUploading: false,
    isComplete: false,
    isUpdateActive:false,
    isDeleteMapping: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        // upload file v2

        case mappingTypes.FETCH_UPLOAD_FILE_IMPORT: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isUploading: true,
                }
            };
        }
        case mappingTypes.FETCH_UPLOAD_FILE_IMPORT_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataUploadFile: data,
                status: {
                    ...statusDefault,
                    isComplete: true,
                    isUploadFile: 'success'
                }
            };
        }
        case mappingTypes.FETCH_UPLOAD_FILE_IMPORT_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                message: error.MESSAGE,
                error_id: error.error_id,
                status: {
                    ...statusDefault,
                    isComplete: true,
                    isUploadFile: "error",
                }
            };
        }
        // get list gẻneric
        case mappingTypes.FETCH_GET_LIST_MAPPING: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                    isGetingList: true,
                    isGetList: true,
                }
            };
        }
        case mappingTypes.FETCH_GET_LIST_MAPPING_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataListMapping: data,
                status: {
                    ...statusDefault,
                    isGetList: false,
                }
            };
        }
        case mappingTypes.FETCH_GET_LIST_MAPPING_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }
        // update active mapping
        case mappingTypes.FETCH_UPDATE_ACTIVE_MAPPING: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                }
            };
        }
        case mappingTypes.FETCH_UPDATE_ACTIVE_MAPPING_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataSuccessUpdateActive: data,
                status: {
                    ...statusDefault,
                    isLoading: false,
                    isUpdateActive:true
                }
            };
        }
        case mappingTypes.FETCH_UPDATE_ACTIVE_MAPPING_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault
            };
        }

        case mappingTypes.FETCH_DELETE_MAPPING: {
            return {
              ...state,
              status: { ...statusDefault, isLoading: true },
              errors: null,
            };
          }
          case mappingTypes.FETCH_DELETE_MAPPING_SUCCESS: {
            return {
              ...state,
              status: {
                isDeleteMapping: true,
                isLoading: false,
              },
            };
          }
          case mappingTypes.FETCH_DELETE_MAPPING_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
              ...state,
              errors: error,
              status: statusDefault,
            };
          }
        default:
            return state;
    }
};

export default reducer;
