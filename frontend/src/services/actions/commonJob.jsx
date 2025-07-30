import * as requestType from '@services/types/commonJob';


// search
export const request = (params) => 
    ({
        type: requestType.REQUEST_REQUEST,
        payload: {
            params,
        },
    });

    
export const requestSuccess = (params) => ({
    type: requestType.REQUEST_SUCCESS,
    payload: {
        data: params,
    },
});

export const requestFailed = (error) => ({
    type: requestType.REQUEST_FAILED,
    payload: {
        error,
    },
});