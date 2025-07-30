import * as uploadFileTypeMapping from '@types/mapping';
export const upLoadFileImport = (params, history) => ({
    type: uploadFileTypeMapping.FETCH_UPLOAD_FILE_IMPORT,
    payload: {
        params,
    },
    history,
});

export const upLoadFileSuccess = (params) => ({
    type: uploadFileTypeMapping.FETCH_UPLOAD_FILE_IMPORT_SUCCESS,
    payload: {
        data: params,
    },
});

export const upLoadFileFailed = (error) => ({
    type: uploadFileTypeMapping.FETCH_UPLOAD_FILE_IMPORT_FAILED,
    payload: {
        error,
    },
});

