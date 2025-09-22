import { VIDEOS_LIST, VIDEOS_LIST_FAILED, VIDEOS_LIST_SUCCESS } from '@services/types/videos';

// VIDEOS
export const actionShowVideosList = (params) => ({
    type: VIDEOS_LIST,
    payload: {
        params,
    },
});
export const actionShowVideosListSuccess = (params) => ({
    type: VIDEOS_LIST_SUCCESS,
    payload: {
        data: params,
    },
});
export const actionShowVideosListFailed = (error) => ({
    type: VIDEOS_LIST_FAILED,
    payload: {
        error,
    },
});
