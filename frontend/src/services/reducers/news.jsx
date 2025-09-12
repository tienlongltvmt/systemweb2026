import * as newsTypes from '@types/news';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
        isLoadingSearch: false,
    },
    hotNews: [],
    normalNews: [],
    videoNews: [],
    searchNewsData: [],
    totalSearchNews: 0,
};
const statusDefault = {
    isLoading: false,
    isLoadingSearch: false,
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
            return {
                ...state,
                errors: error,
                status: statusDefault,
                hotNews: [],
                normalNews: [],
                videoNews: [],
            };
        }

        //search news
        case newsTypes.NEWS_SEARCH: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingSearch: true,
                },
            };
        }
        case newsTypes.NEWS_SEARCH_SUCCESS: {
            const isLoadMore = action.payload.isLoadMore;
            return {
                ...state,
                status: statusDefault,
                searchNewsData: isLoadMore 
                    ? [...state.searchNewsData, ...action.payload.data.DATA.records]
                    : action.payload.data.DATA.records,
                totalSearchNews: action.payload.data.DATA.total_record,
            };
        }
        case newsTypes.NEWS_SEARCH_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case newsTypes.NEWS_CLEAR_SEARCH: {
            return {
                ...state,
                searchNewsData: [],
                totalSearchNews: 0,
                status: statusDefault,
            };
        }

        default:
            return state;
    }
};

export default reducer;
