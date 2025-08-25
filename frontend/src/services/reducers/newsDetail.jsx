import * as newsDetailTypes from '@types/newsDetail';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    detailData: undefined,
    relateData: [],
};
const statusDefault = {
    isLoading: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case newsDetailTypes.NEWS_DETAIL_DATA: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case newsDetailTypes.NEWS_DETAIL_DATA_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailData: action.payload.data.detail.DATA.DATA,
                relateData: action.payload.data.relate.DATA.records,
            };
        }
        case newsDetailTypes.NEWS_DETAIL_DATA_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                detailData: undefined,
                relateData: [],
            };
        }

        default:
            return state;
    }
};

export default reducer;
