import { convertDataList } from '@constants/shared';
import * as targetListTypes from '@types/targetList';

const initialState = {
    errors: null,
    status: {
        isLoading: false,
        isLoadingGetList: false,
        isLoadingDetail: false,
        isLoadingChild: false,
        isLoadingClone: false,
        isLoadingMission: false,
        isLoadingCreateTarget: false,
    },
    unitData: [],
    totalData: 0,
    possitionData: [],
    targetList: [],
    detailData: [],
    listMissionFunction: [],
    childData: [],
    targetObjectCaseAdd: {},
    targetMonthList: [],
    cloneData: {},
};
const statusDefault = {
    isLoading: false,
    isLoadingDetail: false,
    isLoadingChild: false,
    isLoadingClone: false,
    isLoadingGetList: false,
    isLoadingMission: false,
    isLoadingCreateTarget: false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
        // unit
        case targetListTypes.FETCH_UNIT_LIST_TARGET: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case targetListTypes.FETCH_UNIT_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                unitData: convertDataList(action.payload.params.DATA.records),
            };
        }
        case targetListTypes.FETCH_UNIT_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                unitData: [],
            };
        }

        //possition
        case targetListTypes.FETCH_POSSITION_LIST: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case targetListTypes.FETCH_POSSITION_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                possitionData: convertDataList(action.payload.params.DATA.records),
            };
        }
        case targetListTypes.FETCH_POSSITION_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                possitionData: [],
            };
        }

        //target list
        case targetListTypes.FETCH_TARGET_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingGetList: true,
                },
            };
        }
        case targetListTypes.FETCH_TARGET_LIST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                targetList: action.payload.params.DATA?.records || [],
                totalData: action.payload.params.DATA.total_record,
            };
        }
        case targetListTypes.FETCH_TARGET_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                possitionData: [],
            };
        }

        //get detail
        case targetListTypes.GET_DETAIL_TARGET: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingDetail: true,
                },
            };
        }

        case targetListTypes.GET_DETAIL_TARGET_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                detailData: action.payload.params.DATA,
            };
        }

        case targetListTypes.GET_DETAIL_TARGET_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case targetListTypes.GET_REQUEST_TYPES_FOR_OBJECTTIVE: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingMission: true,
                },
            };
        }

        case targetListTypes.GET_REQUEST_TYPES_FOR_OBJECTTIVE_SUCCESS: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingMission: false,
                },
                listMissionFunction: action.payload.params.DATA || [],
            };
        }

        case targetListTypes.FETCH_REQUEST_TYPES_FOR_OBJECTTIVE_FALSE: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingMission: false,
                },
                listMissionFunction: [],
            };
        }

        //get child target
        case targetListTypes.GET_CHILD_TARGET: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingChild: true,
                },
            };
        }

        case targetListTypes.GET_CHILD_TARGET_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                childData: action.payload.params.DATA.records,
            };
        }

        case targetListTypes.GET_CHILD_TARGET_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // create objective
        case targetListTypes.CREATE_OBJECTIVE: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingCreateTarget: true,
                },
            };
        }
        case targetListTypes.CREATE_OBJECTIVE_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                targetObjectCaseAdd: action.payload.params.DATA.record,
            };
        }
        case targetListTypes.CREATE_OBJECTIVE_FALSE: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                targetObjectCaseAdd: null,
            };
        }

        // update objective
        case targetListTypes.UPDATE_OBJECTIVE: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingCreateTarget: true,
                },
            };
        }
        case targetListTypes.UPDATE_OBJECTIVE_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case targetListTypes.UPDATE_OBJECTIVE_FALSE: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // create new version
        case targetListTypes.CREATE_NEW_VERSION: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingCreateTarget: true,
                },
            };
        }
        case targetListTypes.CREATE_NEW_VERSION_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case targetListTypes.CREATE_NEW_VERSION_FALSE: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // get target month
        case targetListTypes.GET_TARGET_MONTH: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingTargetMonth: true,
                },
            };
        }
        case targetListTypes.GET_TARGET_MONTH_SUCCESS: {
            const newData = action.payload.params.DATA.objective_months;
            
            // ✅ CHỈ merge detailMonth vào targetMonthList đã có từ getMonthlyPeriodList
            const updatedList = state.targetMonthList.map(item => {
                return {
                    ...item,
                    detailMonth: newData[item.month] || [],
                };
            });
            
            return {
                ...state,
                status: statusDefault,
                targetMonthList: updatedList,
            };
        }
        case targetListTypes.GET_TARGET_MONTH_FALSE: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                // KHÔNG clear targetMonthList để giữ data từ getMonthlyPeriodList
            };
        }

        // get clone data
        case targetListTypes.GET_CLONE_TARGET: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingClone: true,
                },
                cloneData: {},
            };
        }
        case targetListTypes.GET_CLONE_TARGET_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
                cloneData: action.payload.params.DATA,
            };
        }
        case targetListTypes.GET_CLONE_TARGET_FALSE: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                cloneData: {},
            };
        }

        // check create objective
        case targetListTypes.CHECK_CREATE_OBJECTIVE: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoading: true,
                },
            };
        }
        case targetListTypes.CHECK_CREATE_OBJECTIVE_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case targetListTypes.CHECK_CREATE_OBJECTIVE_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        // get monthly period list
        case targetListTypes.GET_MONTHLY_PERIOD_LIST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingTargetMonth: true,
                },
            };
        }
        case targetListTypes.GET_MONTHLY_PERIOD_LIST_SUCCESS: {
            const records = action.payload.params.DATA?.records || [];
            console.log('[Reducer] GET_MONTHLY_PERIOD_LIST_SUCCESS - records:', records);
            
            // ✅ CHỈ map data từ API trả về, KHÔNG hardcode 12 tháng
            const result = records.map((record) => {
                return {
                    month: record.sequence,
                    periodId: record.id,
                    startDate: record.start_date,
                    toDate: record.to_date,
                    modifyDeadline: record.modify_deadline,
                    description: record.description || record.code,
                    detailMonth: [], // Sẽ được populate từ objectiveData
                };
            });
            
            console.log('[Reducer] Setting targetMonthList to:', result);
            
            return {
                ...state,
                status: statusDefault,
                targetMonthList: result,
            };
        }
        case targetListTypes.GET_MONTHLY_PERIOD_LIST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
                targetMonthList: [],
            };
        }

        // submit objective request
        case targetListTypes.SUBMIT_OBJECTIVE_REQUEST: {
            return {
                ...state,
                status: {
                    ...statusDefault,
                    isLoadingCreateTarget: true,
                },
            };
        }
        case targetListTypes.SUBMIT_OBJECTIVE_REQUEST_SUCCESS: {
            return {
                ...state,
                status: statusDefault,
            };
        }
        case targetListTypes.SUBMIT_OBJECTIVE_REQUEST_FAILED: {
            const { error } = action.payload;
            return {
                ...state,
                errors: error,
                status: statusDefault,
            };
        }

        case targetListTypes.CLEAR_TARGET_DETAIL_DATA: {
            return {
                ...state,
                detailData: [],
                childData: [],
                targetMonthList: [],
                listMissionFunction: [],
                status: statusDefault,
            };
        }

        case 'RESET': {
            return {
                ...initialState,
                status: statusDefault,
            };
        }

        default:
            return state;
    }
};

export default reducer;
