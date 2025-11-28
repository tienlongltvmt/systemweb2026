import * as requestAssignTypes from '@types/requestAssign';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
    },
    totalData: 0,
    kpiList: [],
    childData: [],
    kpiGroupList: [],
    planId: null,
    file: null,
    detailData: null,
    idCreateAssignmentTableObject: {},
    personnel: [],
    unitData: [],
    detailKPI: {},
    type: '',
    updateDetail: {},
};
const statusDefault = {
    isLoading: false,
    isLoadingDetail: false,
    isLoadingChild: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        case requestAssignTypes.FETCH_REQUEST_ASSIGN_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingGetList: true,
                },
            };
        }
        default:
            return state;
    }
};

export default reducer;
