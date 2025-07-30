
import * as uploadFileTypes from '@types/uploadFile';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isUploadFile:false,
        isUploading: false,
        isComplete: false,
    }
};
const statusDefault = {
    isUploadFile:false,
    isUploading: false,
    isComplete: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case uploadFileTypes.FETCH_UPLOAD_FILE: {
        return {
            ...state,
            status: {
                ...statusDefault, 
                isUploading: true,
            }
        };
    }
    case uploadFileTypes.FETCH_UPLOAD_FILE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataUploadFile: data,
            status:{
                ...statusDefault,
                isComplete: true,
                isUploadFile:true
            }
        };
    }
    case uploadFileTypes.FETCH_UPLOAD_FILE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: {...statusDefault, isComplete: true, }
        };
    }
    case uploadFileTypes.FETCH_UPLOAD_FILE_APPROVE: {
        return {
            ...state,
            status: {
                ...statusDefault, 
                isUploading: true,
            }
        };
    }
    case uploadFileTypes.FETCH_UPLOAD_FILE_APPROVE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataUploadFile: data,
            status:{
                ...statusDefault,
                isUploading:false,
                isComplete: true,
                isUploadFile:true
            }
        };
    }
    case uploadFileTypes.FETCH_UPLOAD_FILE_APPROVE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: {...statusDefault, isComplete: true, }
        };
    }
    case uploadFileTypes.FETCH_RESET_UPLOAD_FILE:{
        return{
            ...state,
            status:{
                ...statusDefault,
            }
        };
    }
    default:
        return state;
    }
};

export default reducer;
