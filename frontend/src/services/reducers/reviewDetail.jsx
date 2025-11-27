import * as types from '@types/reviewDetail';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    reviewDetails: {},
};

const statusDefault = {
    isLoading: false,
};

const reducer = (state = initialState, action) => {
    switch (action.type) {
        case types.CREATE_REVIEW_DETAIL:
        case types.UPDATE_REVIEW_DETAIL: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }

        case types.CREATE_REVIEW_DETAIL_SUCCESS:
        case types.UPDATE_REVIEW_DETAIL_SUCCESS: {
            const data = action.payload.params;
            const { request_id } = data;
            return {
                ...state,
                status: statusDefault,
                reviewDetails: {
                    ...state.reviewDetails,
                    [request_id]: data,
                },
            };
        }

        case types.CREATE_REVIEW_DETAIL_FAILED:
        case types.UPDATE_REVIEW_DETAIL_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        default:
            return state;
    }
};

export default reducer;
