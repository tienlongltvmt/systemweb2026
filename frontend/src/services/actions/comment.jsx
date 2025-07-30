import * as commentTypes from '@types/comment';
export const createComment= (params, history) => ({
    type: commentTypes.FETCH_CREATE_COMMENT,
    payload: {
        params,
    },
    history,
});

export const createCommentSuccess = (params) => ({
    type: commentTypes.FETCH_CREATE_COMMENT_SUCCESS,
    payload: {
        data: params,
    },
});

export const createCommentFailed = (error) => ({
    type: commentTypes.FETCH_CREATE_COMMENT_FAILED,
    payload: {
        error,
    },
});


export const actionGetListDataComment = (params) =>({
    type: commentTypes.FETCH_DATA_COMMENT_DETAIL,
    payload: {
        params,
    },
    history,
})

export const actionGetListDataCommentSuccess = (params) =>({
    type: commentTypes.FETCH_DATA_COMMENT_DETAIL_SUCCESS,
    payload: {
      data:  params,
    },
    history,
})

export const actionGetListDataCommentFail = (error) =>({
    type: commentTypes.FETCH_DATA_COMMENT_DETAIL_FAILED,
    payload: {
        error,
    },
    history,
})

export const actionResetDataComment = (params) => ({
    type: commentTypes.FETCH_RESET_DATA_COMMENT,
    payload:{
        params
    },
    history
})