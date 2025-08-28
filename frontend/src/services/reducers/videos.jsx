import * as videosTypes from '@types/videos';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
        // isLoadingSearch: false,
    },
    listVideos: [],
    totalVideos: 0,
};
const statusDefault = {
    isLoading: false,
    // isLoadingSearch: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case videosTypes.VIDEOS_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case videosTypes.VIDEOS_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                listVideos: [...state.listVideos, ...action.payload.data.DATA.records],
                totalVideos: action.payload.data.DATA.total_record,
            };
        }
        case videosTypes.VIDEOS_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                listVideos: [],
                totalVideos: 0,
            };
        }

        default:
            return state;
    }
};

export default reducer;
