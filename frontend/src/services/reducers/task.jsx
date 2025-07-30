
import * as taskTypes from '@types/task';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isCreateTask:false,
        isListTask: false,
        isListSubTask: false,
        isLoading: false,
        isListTaskByRequestId: false
    },
    dataListTask:[]
};
const statusDefault = {
    isCreateTask: false,
    isListTask: false,
    isListSubTask: false,
    isLoading: false,
    isListTaskByRequestId: false
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case taskTypes.FETCH_CREATE_TASK: {
        return {
            ...state,
            status: {...statusDefault,
                isLoading: true
            }
        };
    }
    case taskTypes.FETCH_CREATE_TASK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataCreateTask: data,
            status:{
                ...statusDefault,
                isCreateTask:true
            }
        };
    }
    case taskTypes.FETCH_CREATE_TASK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            create_error: error,
            status: statusDefault
        };
    }
    // danh sách tác vụ
    case taskTypes.FETCH_GET_LIST_TASK: {
        return {
            ...state,
            dataListTask:[],
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case taskTypes.FETCH_GET_LIST_TASK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListTask: data.list_subtask,
            status:{
                isListTask:true
            }
        };
    }
    case taskTypes.FETCH_GET_LIST_TASK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // danh sách tác vụ task cha
    //subtask_from_request_extend
    case taskTypes.FETCH_GET_LIST_SUB_TASK: {
        return {
            ...state,
            dataListSubTask: [],
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case taskTypes.FETCH_GET_LIST_SUB_TASK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListSubTask: data.subtask,
            status:{
                isListSubTask:true
            }
        };
    }
    case taskTypes.FETCH_GET_LIST_SUB_TASK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // danh sách tác vụ theo id
    case taskTypes.FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID: {
        return {
            ...state,
            dataListTaskByRequestId: [],
            status: statusDefault
        };
    }
    case taskTypes.FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListTaskByRequestId: data.list_subtask,
            status:{
                ...statusDefault,
                isListTaskByRequestId:true
            }
        };
    }
    case taskTypes.FETCH_GET_LIST_SUB_TASK_BY_REQUEST_ID_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //reset
    case taskTypes.FETCH_RESET_TASK: {
        return {
            dataListTask:[],
            dataListSubTask: [],
            dataListTaskByRequestId: [],
            status: statusDefault
        };
    }
    default:
        return state;
    }
};

export default reducer;
