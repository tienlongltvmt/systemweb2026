import * as newsTypes from '@types/news';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    hotNews: [],
    normalNews: [],
    videoNews: [],
};
const statusDefault = {
    isLoading: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case newsTypes.NEWS_HOMEPAGE_DATA: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case newsTypes.NEWS_HOMEPAGE_DATA_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                hotNews: action.payload.data.DATA.hot_news,
                normalNews: action.payload.data.DATA.normal_news,
                videoNews: action.payload.data.DATA.video_news,
            };
        }
        case newsTypes.NEWS_HOMEPAGE_DATA_FAILED: {
            const { error } = action.payload;
            // toastFail(error.MESSAGE);
            return {
                ...state,
                errors: error,
                status: statusDefault,
                hotNews: [],
                normalNews: [],
                videoNews: [],
            };
        }

        default:
            return state;
    }
};

export default reducer;
