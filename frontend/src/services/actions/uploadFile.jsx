import * as uploadFileTypes from '@types/uploadFile';
export const upLoadFile = (params, history) => {
    return {
        type: uploadFileTypes.FETCH_UPLOAD_FILE,
        payload: {
            params,
        },
        history,
    };
};

export const upLoadFileSuccess = (params) => ({
    type: uploadFileTypes.FETCH_UPLOAD_FILE_SUCCESS,
    payload: {
        data: params,
    },
});

export const upLoadFileFailed = (error) => ({
    type: uploadFileTypes.FETCH_UPLOAD_FILE_FAILED,
    payload: {
        error,
    },
});

export const upLoadFileApprove = (params, history) => ({
    type: uploadFileTypes.FETCH_UPLOAD_FILE_APPROVE,
    payload: {
        params,
    },
    history,
});

export const upLoadFileApproveSuccess = (params) => ({
    type: uploadFileTypes.FETCH_UPLOAD_FILE_APPROVE_SUCCESS,
    payload: {
        data: params,
    },
});

export const upLoadFileApproveFailed = (error) => ({
    type: uploadFileTypes.FETCH_UPLOAD_FILE_APPROVE_FAILED,
    payload: {
        error,
    },
});


export const resetUploadFile = (params) =>(
    {
        type:uploadFileTypes.FETCH_RESET_UPLOAD_FILE,
        payload:{
            params
        }
    }
);