import * as commentTypes from '@types/comment';
import { toastSuccess, toastFail } from '@commons/utils';

const initialState = {
    errors: null,
    status: {
        isGetListComment: false,
        isCreateComment: false,
        isReload: false,
        isLoadingComment: false,
    },
    dataComment: [],
};
const statusDefault = {
    isCreateComment: false,
    isReload: false,
    isGetListComment: false,
    isLoadingComment: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case commentTypes.FETCH_CREATE_COMMENT: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isReload: true,
                    isLoadingComment: true,
                },
            };
        }
        case commentTypes.FETCH_CREATE_COMMENT_SUCCESS: {
            const { data } = action.payload;
            toastSuccess('Bạn đã đăng bình luận thành công!');
            return {
                ...state,
                dataCreateComment: data,
                status: {
                    ...statusDefault,
                    isCreateComment: true,
                    isReload: false,
                    isLoadingComment: false,
                },
            };
        }
        case commentTypes.FETCH_CREATE_COMMENT_FAILED: {
            const { error } = action.payload;
            toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case commentTypes.FETCH_DATA_COMMENT_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isReload: true,
                },
            };
        }
        case commentTypes.FETCH_DATA_COMMENT_DETAIL_SUCCESS: {
            const { data } = action.payload;
            return {
                ...state,
                dataComment: data?.DATA?.DATA?.messages,
                status: {
                    ...statusDefault,
                    isReload: false,
                },
            };
        }
        case commentTypes.FETCH_DATA_COMMENT_DETAIL_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }
        case commentTypes.FETCH_RESET_DATA_COMMENT: {
            return {
                ...state,
                dataComment: [],
                status: statusDefault,
            };
        }
        default:
            return state;
    }
};

export default reducer;
