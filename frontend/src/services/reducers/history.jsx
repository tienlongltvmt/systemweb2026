import * as historyTypes from '@types/history';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
        isAction: false,
        isSaveHistory: false,
        isBackHistory:false,
        isScrollTop:false,
    },
    dataHistory: {
        news:{
            data:[],
            dataBlock:[],
            ids:[],
            filter:{},
        }
    },
};
const statusDefault = {
    isLoading: false,
    isAction: false,
    isSaveHistory: false,
    isBackHistory:false,
    isScrollTop:false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case historyTypes.FETCH_SAVE_HISTORY: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case historyTypes.FETCH_SAVE_HISTORY_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataHistory:data,
                status: {
                    ...statusDefault,
                    isLoading: false,
                    isSaveHistory: true,
                },
            };
        }
        case historyTypes.FETCH_SAVE_HISTORY_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // back page

        case historyTypes.FETCH_BACK_HISTORY: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case historyTypes.FETCH_BACK_HISTORY_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: false,
                    isBackHistory: true,
                },
            };
        }
        case historyTypes.FETCH_BACK_HISTORY_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case historyTypes.FETCH_RESET_BACK_HISTORY: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case historyTypes.FETCH_SCROLL_TO_TOP: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isScrollTop: true,
                },
            };
        }
        case historyTypes.FETCH_RESET_SCROLL_TO_TOP: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isScrollTop: false,
                },
            };
        }
        
        default:
            return state;
    }
};

export default reducer;
