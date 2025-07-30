import * as historyTypes from '@types/history';

export const actionSaveHistory = (params) =>({
    type: historyTypes.FETCH_SAVE_HISTORY,
    payload: {
        params,
    },
})
export const actionSaveHistorySuccess = (params) =>({
    type: historyTypes.FETCH_SAVE_HISTORY_SUCCESS,
    payload: {
        data:params,
    },
})
export const actionSaveHistoryFailed = (error) =>({
    type: historyTypes.FETCH_SAVE_HISTORY_FAILED,
    payload: {
        error,
    },
})


export const actionBackHistory = (params) =>({
    type: historyTypes.FETCH_BACK_HISTORY,
    payload: {
        params,
    },
})
export const actionBackHistorySuccess = (params) =>({
    type: historyTypes.FETCH_BACK_HISTORY_SUCCESS,
    payload: {
        data:params,
    },
})
export const actionBackHistoryFailed = (error) =>({
    type: historyTypes.FETCH_BACK_HISTORY_FAILED,
    payload: {
        error,
    },
})

export const actionResetBackHistory = (params) =>({
    type: historyTypes.FETCH_RESET_BACK_HISTORY,
    payload: {
    },
})
export const actionScrollToTop = (params) =>({
    type: historyTypes.FETCH_SCROLL_TO_TOP,
    payload: {
    },
})

export const actionResetScrollToTop = (params) =>({
    type: historyTypes.FETCH_RESET_SCROLL_TO_TOP,
    payload: {
    },
})
