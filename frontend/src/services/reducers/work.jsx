import * as workTypes from '@types/work';
import { toastSuccess,toastFail} from '@commons/utils';
import { TrafficRounded } from '@material-ui/icons';

const initialState = {
    errors: null,
    status:{
        isCreateWork:false,
        isCloneWork: false,
        isListCreated: false,
        isGetWorkDetail: false,
        isWorkEvaluate: false,
        isWorkDetailContent:false,
        isWorkStart: false,
        isWorkReassign: false,
        isWorkCancel: false,
        isUpdateWorkResult: false,
        isUploadFileWorkResult: false,
        isWorkRefuse: false,
        isUpdateWorkList: false,
        isWaitRate: false,
        isGetListWaitingRate:false,
        isStatisticalRatingDetail: false,
        isInviteRateTask: false,
        isLoadingDepartment: false,
        isLoadingSla:false,
        isCalling:false,
        isReload:false,
        isActionDoneSuccess: false,
        isGetProcessInfo: false,
        isRequestInfo: false,
        isRequestExtend: false,
        isStartNoNoti:false,
        isGetListNewSubTask:false,
        isRejectWork:false,
        isGetListDepartment:false,
        isLoadingListFile:false,
        isGetListFile:false,
        isGetListFund:false,
        isLoadingGetListFund:false,
        isLoadingSearchFundCode:false,
        isEditProfileSuccess:false,
        isGetEvaluationByDepartment:false,
        isGetListEvalution:false,
        isLoadingGetListEvalution:false,
        isLoadingBypassRejection:false,
        isLoading:false,
        isSearchFundCodeSuccess:false,
        isBypassSuccess:false,
        isLoadingReassign:false,
        isLoadingClone:false
    },
    dataCreateWork :{},
    dataCloneWork:{},
    dataListCreated:[],
    dataListReceive:[],
    dataWorkDetail:{},
    dataWorkEvaluate:{},
    dataWorkDetailContent:{},
    dataListWaitingRate:[],
    dataInviteRateTask: {},
    dateDetailSla:{},
    dataWorkList:[],
    dataSLARequest:[],
    dataDetailApprovedInfo:{},
    dataNewListSubtask:[],
    dataRejectWork:{},
    dataWorkDetailV2: {},
    dataViewDetail:[],
    dataWorkDetailNewV2:{},
    dataRequestListDeparment:{},
    listFiles:[],
    listFundCode:[],
    dataSearchFundCode:[],
    dataEdit:null,
    dataContent:'',
    detailEvalution:[],
    listEvalution:[],
    dataCreateDoneFile:null,
    listFileDone:[],
    dataParentDetail:{},
    fundReasons:{},
    dataSearchReason:[],
};
const statusDefault = {
    isLoadingSearchFundCode:false,
    isLoadingGetListEvalution:false,
    isGetListEvalution:false,
    isGetEvaluationByDepartment:false,
    isGetListFile:false,
    isLoadingListFile:false,
    isLoadingDepartment: false,
    isCreateWork: false,
    isCloneWork: false,
    isListCreated: false,
    isListReceive: false,
    isGetWorkDetail: false,
    isWorkEvaluate: false,
    isWorkDetailContent:false,
    isWorkStart: false,
    isWorkReassign: false,
    isWorkCancel: false,
    isUpdateWorkResult: false,
    isUploadFileWorkResult: false,
    isWorkRefuse: false,
    isUpdateWorkList: false,
    isWaitRate: false,
    isGetListWaitingRate:false,
    isStatisticalRatingDetail: false,
    isInviteRateTask: false,
    isLoading: false,
    isLoadingSla:false,
    isCalling:false,
    isReload:false,
    isActionDoneSuccess: false,
    isGetProcessInfo: false,
    isRequestInfo: false,
    isRequestExtend: false,
    isStartNoNoti:false,
    isGetListNewSubTask:false,
    isRejectWork:false,
    isGetListDepartment:false,
    isGetListFund:false,
    isLoadingGetListFund:false,
    isEditProfileSuccess:false,
    isGetListFile:false,
    isLoadingBypassRejection:false,
    isSearchFundCodeSuccess:false,
    isBypassSuccess:false,
    isLoadingReassign:false,
    isLoadingClone:false
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    case workTypes.FETCH_CREATE_WORK: {
        return {
            ...state,
            status: {...statusDefault, isLoading: true},
            errors: null
        };
    }
    case workTypes.FETCH_CREATE_WORK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataCreateWork: data,
            status:{
                isCreateWork:true,
                isLoading: false
            }
        };
    }
    case workTypes.FETCH_CREATE_WORK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case workTypes.FETCH_CREATE_FREQUENCE_WORK: {
        return {
            ...state,
            status: {...statusDefault, isLoading: true},
            errors: null
        };
    }
    case workTypes.FETCH_CREATE_WORK_FREQUENCE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataCreateWork: data,
            status:{
                isCreateWork:true,
                isLoading: false
            }
        };
    }
    case workTypes.FETCH_CREATE_WORK_fREQUENCE_FAILED: {
        const { error } = action.payload;
        toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //clone
    case workTypes.FETCH_CLONE_WORK: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
                isLoadingClone:true,
            },

        };
    }
    case workTypes.FETCH_CLONE_WORK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataCloneWork: data.clone_request,
            status:{
                ...statusDefault,
                isCloneWork:true,
                // isReload:true
            }
        };
    }
    case workTypes.FETCH_CLONE_WORK_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            errorClone: error,
            status: statusDefault
        };
    }
    // ds công việc giao
    case workTypes.FETCH_LIST_WORK_CREATED: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_LIST_WORK_CREATED_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListCreated: data.list_normal,
            status:{
                isListCreated:true
            }
        };
    }
    case workTypes.FETCH_LIST_WORK_CREATED_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // ds công việc nhận
    case workTypes.FETCH_LIST_WORK_RECEIVE: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_LIST_WORK_RECEIVE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListReceive: data.list_normal,
            status:{
                isListReceive:true
            }
        };
    }
    case workTypes.FETCH_LIST_WORK_RECEIVE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // chi tiết công việc
    case workTypes.FETCH_WORK_DETAIL: {
        return {
            ...state,
            dataWorkDetail: {},
            status: {
                ...statusDefault,
                isGetWorkDetail:true
            }
        };
    }
    case workTypes.FETCH_WORK_DETAIL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkDetail: data.info_request,
            status:{
                ...statusDefault,
                isGetWorkDetail:false,
                isLoading:false,
                isRequestInfo: true,
            }
        };
    }
    case workTypes.FETCH_WORK_DETAIL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //get work detail v2 
    case workTypes.FETCH_WORK_DETAIL_V2: {
        return {
            ...state,
            dataWorkDetailV2: {},
            dataViewDetail:[],
            status: {
                ...statusDefault,
                isGetWorkDetail:true
            }
        };
    }
       //get work detail new v2 
       case workTypes.FETCH_WORK_DETAIL_NEW_V2: {
        return {
            ...state,
            dataWorkDetailNewV2: {},
            request_text_validate: state.request_text,
            status: {
                ...statusDefault,
                isGetWorkDetail:true
            }
        };
    }
    case workTypes.FETCH_WORK_DETAIL_SUCCESS_V2: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkDetailV2: data.DATA,
            dataViewDetail:data.VIEW,
            status:{
                ...statusDefault,
                isGetWorkDetail:false,
                isLoading:false,
                isRequestInfo: true,
            }
        };
    }
    case workTypes.FETCH_WORK_DETAIL_SUCCESS_NEW_V2: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkDetailNewV2: data,
            request_text_validate: state.request_text,
            status:{
                ...statusDefault,
                isGetWorkDetail:false,
                isLoading:false,
                isRequestInfo: true,
            }
        };
    }
    case workTypes.FETCH_WORK_DETAIL_FAILED_V2: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case workTypes.FETCH_WORK_DETAIL_FAILED_NEW_V2: {
        const { error } = action.payload;
        toastFail(error.MESSAGE)
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // đánh giá công việc
    case workTypes.FETCH_WORK_EVALUATE: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_WORK_EVALUATE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkEvaluate: data,
            status:{
                isWorkEvaluate:true
            }
        };
    }
    case workTypes.FETCH_WORK_EVALUATE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // chi tiết nội dung  công việc
    case workTypes.FETCH_WORK_DETAIL_CONTENT: {
        return {
            ...state,
            dataWorkDetailContent: {},
            status: {
                ...statusDefault,
                isWorkDetailContent:true
            }
        };
    }
    case workTypes.FETCH_WORK_DETAIL_CONTENT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkDetailContent: data.request_detail_info,
            status:{
                ...statusDefault,
                isWorkDetailContent:false,
                isRequestExtend: true
            }
        };
    }
    case workTypes.FETCH_WORK_DETAIL_CONTENT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // triển khai - tiếp nhận  công việc
    case workTypes.FETCH_WORK_START: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isCalling:true,
            }
        };
    }
    case workTypes.FETCH_WORK_START_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            dataWorkStart: data,
            status:{
                isWorkStart:true,
                isReload:true,
                isCalling:false,
            }
        };
    }
    case workTypes.FETCH_WORK_START_FAILED: {
        const { error } = action.payload;
        const errorMess = error?.reason  || error?.MESSAGE;
        toastFail(errorMess);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //action no noti 
    case workTypes.FETCH_WORK_START_NO_NOTIFICATION: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isStartNoNoti:false
            }
        };
    }
    case workTypes.FETCH_WORK_START_NO_NOTIFICATION_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            isStartNoNoti:true
        };
    }
    case workTypes.FETCH_WORK_START_NO_NOTIFICATION_FAILED: {
        const { error } = action.payload;
        const errorMess = error?.reason || error?.MESSAGE;
        toastFail(errorMess);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // phân công lại  công việc
    case workTypes.FETCH_WORK_REASSIGN: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
                isLoadingReassign:true,
            }
        };
    }
    case workTypes.FETCH_WORK_REASSIGN_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkReassign: data,
            status:{
                ...statusDefault,
                isWorkReassign:true,
                isReload:true,
            }
        };
    }
    case workTypes.FETCH_WORK_REASSIGN_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // hủy  công việc
    case workTypes.FETCH_WORK_CANCEL: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isCalling:true,
            }
        };
    }
    case workTypes.FETCH_WORK_CANCEL_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            dataWorkCancel: data,
            status:{
                isWorkCancel:true,
                isReload:true,
                isCalling:false,
            }
        };
    }
    case workTypes.FETCH_WORK_CANCEL_FAILED: {
        const { error } = action.payload;
        toastFail('Bạn đã huỷ công việc không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // cập nhật kết quả công việc
    case workTypes.FETCH_UPDATE_WORK_RESULT: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
            }
        };
    }
    case workTypes.FETCH_UPDATE_WORK_RESULT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataUpdateWorkResult: data,
            status:{
                isUpdateWorkResult:true,
                isReload:true,
            }
        };
    }
    case workTypes.FETCH_UPDATE_WORK_RESULT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // upload file kết quả công việc
    case workTypes.FETCH_UPLOAD_FILE_WORK_RESULT: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_UPLOAD_FILE_WORK_RESULT_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataUploadFileWorkResult: data,
            status:{
                isUploadFileWorkResult:true,
                isReload:true,
            }
        };
    }
    case workTypes.FETCH_UPLOAD_FILE_WORK_RESULT_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // từ chối công việc
    case workTypes.FETCH_WORK_REFUSE: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
                isCalling:true
            }
        };
    }
    case workTypes.FETCH_WORK_REFUSE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataWorkFuse: data,
            status:{
                ...statusDefault,
                isWorkRefuse:true,
                isReload:true,
                isCalling:false
            }
        };
    }
    case workTypes.FETCH_WORK_REFUSE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // cập nhật danh sách yêu cầu
    case workTypes.FETCH_UPDATE_WORK_LIST: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
            }
        };
    }
    case workTypes.FETCH_UPDATE_WORK_LIST_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataUpdateWorkList: data,
            status:{
                isUpdateWorkList:true
            }
        };
    }
    case workTypes.FETCH_UPDATE_WORK_LIST_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Hoàn thành và mời đánh giá
    case workTypes.FETCH_WAIT_RATE: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
                isCalling:true
            }
        };
    }
    case workTypes.FETCH_WAIT_RATE_SUCCESS: {
        const { data } = action.payload;
        toastSuccess('Bạn đã hoàn thành công việc!');
        return {
            ...state,
            dataWaitRate: data,
            status:{
                isWaitRate:true,
                isReload:true,
                isCalling:false
            }
        };
    }
    case workTypes.FETCH_WAIT_RATE_FAILED: {
        const { error } = action.payload;
        toastFail('Bạn đã hoàn thành công việc không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //  mời đánh giá 
    case workTypes.FETCH_INVITE_RATE_TASK: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true,
            }        };
    }
    case workTypes.FETCH_INVITE_RATE_TASK_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataInviteRateTask: data,
            status:{
                ...statusDefault,
                isInviteRateTask:true,
                // isReload:true,
            }
        };
    }
    case workTypes.FETCH_INVITE_RATE_TASK_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // danh sách công việc chờ đánh giá
    case workTypes.FETCH_GET_LIST_WAITING_RATE: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_GET_LIST_WAITING_RATE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListWaitingRate: data.list_normal ||
            data.list_emergency || data.list_over_due ||
            data.list_important ||data.list_usually ||
            data.list_extremely_important || data?.list_all 
            ,
            status:{
                isGetListWaitingRate:true
            }
        };
    }
    case workTypes.FETCH_GET_LIST_WAITING_RATE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Lấy danh sách đánh giá chất lượng công việc
    case workTypes.FETCH_STATISTICAL_RATING_DETAIL: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_STATISTICAL_RATING_DETAIL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataStatisticalRatingDetail: data,
            status:{
                isStatisticalRatingDetail:true
            }
        };
    }
    case workTypes.FETCH_STATISTICAL_RATING_DETAIL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //actions done 
    case workTypes.FETCH_ACTION_DONE_WORK: {
        return {
            ...state,
            status: {...statusDefault, 
                isLoading: true,
                isCalling:true
            }
        };
    }
    case workTypes.FETCH_ACTION_DONE_WORK_SUCCESS: {
        const { data } = action.payload;
        // toastSuccess('Bạn đã hoàn thành công việc thành công!');
        return {
            ...state,
            dataWorkCancel: data,
            status:{
                ...statusDefault,
                isActionDoneSuccess: true,
                isCalling:false,
                isReload:true
            }
        };
    }
    case workTypes.FETCH_ACTION_DONE_WORK_FAILED: {
        const { error } = action.payload;
        // toastFail('Bạn đã hoàn thành công việc không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //action continue
    case workTypes.FETCH_ACTION_CONTINUE_WORK: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isCalling:true
            }
        };
    }
    case workTypes.FETCH_ACTION_CONTINUE_WORK_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            dataWorkCancel: data,
            status:{
                isReload:true,
                isCalling:false
            }
        };
    }
    case workTypes.FETCH_ACTION_CONTINUE_WORK_FAILED: {
        const { error } = action.payload;
        toastFail('Bạn đã tiếp tục hồ sơ không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //action active
    case workTypes.FETCH_ACTION_ACTIVE_WORK: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isCalling:true
            }
        };
    }
    case workTypes.FETCH_ACTION_ACTIVE_WORK_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            dataWorkCancel: data,
            status:{
                isReload:true,
                isCalling:false
            }
        };
    }
    case workTypes.FETCH_ACTION_ACTIVE_WORK_FAILED: {
        const { error } = action.payload;
        toastFail('Bạn đã lưu trữ hồ sơ không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //action validation
    case workTypes.FETCH_ACTION_VALIDATION_WORK: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isCalling:true
            }
        };
    }
    case workTypes.FETCH_ACTION_VALIDATION_WORK_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            dataWorkCancel: data,
            status:{
                isReload:true,
                isCalling:false
            }
        };
    }
    case workTypes.FETCH_ACTION_VALIDATION_WORK_FAILED: {
        const { error } = action.payload;
        const errorMess = error?.reason ? error?.reason : error?.MESSAGE;
        toastFail(errorMess);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // action refuse done 
    case workTypes.FETCH_ACTION_REFUSE_DONE_WORK: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isCalling:true
            }
        };
    }
    case workTypes.FETCH_ACTION_REFUSE_DONE_WORK_SUCCESS: {
        const { data } = action.payload;
        toastSuccess(data.MESSAGE);
        return {
            ...state,
            dataWorkCancel: data,
            status:{
                isReload:true,
                isCalling:false
            }
        };
    }
    case workTypes.FETCH_ACTION_REFUSE_DONE_WORK_FAILED: {
        const { error } = action.payload;
        toastFail('Bạn đã từ chối hoàn thành công việc không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //list sla
    case workTypes.FETCH_SLA_REQUEST_MANAGEMENT: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isCalling:true,
                isLoadingSla:true
            }
        };
    }
    case workTypes.FETCH_SLA_REQUEST_MANAGEMENT_SUCCESS: {
        const { data } = action.payload;
        // toastSuccess(data.MESSAGE);
        return {
            ...state,
            dataSLARequest: data?.list_all,
            status:{
                isCalling:false,
                isLoadingSla:false
            }
        };
    }
    case workTypes.FETCH_SLA_REQUEST_MANAGEMENT_FAILED: {
        const { error } = action.payload;
        // toastFail('Bạn đã từ chối hoàn thành công việc không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //detail Sla 
    case workTypes.FETCH_DETAIL_PROPOSE_SLA: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_DETAIL_PROPOSE_SLA_SUCCESS: {
        const { data } = action.payload;
        // toastSuccess(data.MESSAGE);
        return {
            ...state,
            dateDetailSla: data,
            // status:{
            //     isReload:true
            // }
        };
    }
    case workTypes.FETCH_DETAIL_PROPOSE_SLA_FAILED: {
        const { error } = action.payload;
        // toastFail('Bạn đã từ chối hoàn thành công việc không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //handle propose sla
    case workTypes.FETCH_HANDLE_PROPOSE_SLA: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case workTypes.FETCH_HANDLE_PROPOSE_SLA_SUCCESS: {
        const { data } = action.payload;
        // toastSuccess(data.MESSAGE);
        return {
            ...state,
            // dataSLARequest: data?.list_all,
            // status:{
            //     isReload:true
            // }
        };
    }
    case workTypes.FETCH_HANDLE_PROPOSE_SLA_FAILED: {
        const { error } = action.payload;
        // toastFail('Bạn đã từ chối hoàn thành công việc không thành công!');
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //update work list local 
    case workTypes.UPDATE_LIST_WORK_LOCAL: {
        const data = action.payload;
        return {
            ...state,
            dataWorkList:data?.params,
        };
    }
    // get info Process work 
    case workTypes.FETCH_GET_PROCESS_INFO: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case workTypes.FETCH_GET_PROCESS_INFO_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            processWork: data.info_request,
            status:{
                ...statusDefault,
                isGetProcessInfo:true
            }
        };
    }
    case workTypes.FETCH_GET_PROCESS_INFO_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //detail approved info

    case workTypes.FETCH_DETAIL_APPROVED_INFO: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case workTypes.FETCH_DETAIL_APPROVED_INFO_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataDetailApprovedInfo: data.info_request,
            status:{
                ...statusDefault,
            }
        };
    }
    case workTypes.FETCH_DETAIL_APPROVED_INFO_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // new list 
    case workTypes.FETCH_WORK_LIST_SUBTASK_V2: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    
    case workTypes.FETCH_WORK_LIST_SUBTASK_V2_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataNewListSubtask: data,
            status:{
                ...statusDefault,
                isLoading: false
            }
        };
    }
    case workTypes.FETCH_WORK_LIST_SUBTASK_V2_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    case workTypes.FETCH_REJECT_WORK:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }

    
    case workTypes.FETCH_REJECT_WORK_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            dataRejectWork:data,
            status: {
                ...statusDefault,
                isLoading: false,
                isRejectWork:true,
                isReload:true,
            }
        };
    }
    case workTypes.FETCH_REJECT_WORK_FAILED:{
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //
    case workTypes.FETCH_REQUEST_DEPARTMENT:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingDepartment: true,
            }
        };
    }
   
    case workTypes.FETCH_REQUEST_DEPARTMENT_SUCCESS:{
        const { params } = action.payload
        return {
            ...state,
            dataRequestListDeparment:params,
            status: {
                ...statusDefault,
                isLoadingDepartment: false,
                isGetListDepartment:true,
            }
        };
    }
    case workTypes.FETCH_REQUEST_DEPARTMENT_FAILED:{
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // 
    case workTypes.FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingListFile: true
            }
        };
    }
    case workTypes.FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD_SUCCESS:{
        const { data } = action.payload
     
        return {
            ...state,
            listFiles:data.attachment_list,
            status: {
                ...statusDefault,
                isLoadingListFile: false,
                isGetListFile:true,
            }
        };
    }
    case workTypes.FETCH_REQUEST_ATTCHMENT_FILES_UPLOAD_FAILED:{
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }


    //
    
    
    case workTypes.FETCH_ACTION_GET_LIST_FUND:{
        return{
            ...state,
            status: {
                ...statusDefault,
                isLoadingGetListFund: true,
            }
        }
    };
     // evalution by department_id
    
    case workTypes.FETCH_ACTION_GET_LIST_FUND_SUCCESS:{
        const { data } = action.payload
     
        return {
            ...state,
            listFundCode:data,
            status: {
                ...statusDefault,
                isGetListFund:true,
                isLoadingGetListFund:false
            }
        };
    }
    case workTypes.FETCH_ACTION_GET_LIST_FUND_FAILED:{
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    case workTypes.FETCH_GET_EVALUATION_DEPARTMENT:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingGetListFund:true
            }
        };
    }

    case workTypes.FETCH_GET_EVALUATION_DEPARTMENT_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            detailEvalution:data,
            status: {
                ...statusDefault,
                isGetEvaluationByDepartment: true,
                isLoadingGetListEvalution:false,
            }
        };
    }

    case workTypes.FETCH_GET_EVALUATION_DEPARTMENT_FAILED:{
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // evalution by request id
    case workTypes.FETCH_GET_EVALUATION_BY_REQUEST_ID:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingGetListEvalution: true
            }
        };
    }

    case workTypes.FETCH_GET_EVALUATION_BY_REQUEST_ID_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            listEvalution:data,
            status: {
                ...statusDefault,
                isGetListEvalution: true,
                isLoadingGetListEvalution:false,
            }
        };
    }

    case workTypes.FETCH_GET_EVALUATION_BY_REQUEST_ID_FAILED:{
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // search list fund
    case workTypes.FETCH_ACTION_SEARCH_LIST_FUND_CODE:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingSearchFundCode:true
            }
        }
     };
    // FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES
    case workTypes.FETCH_ACTION_SEARCH_LIST_FUND_CODE_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            dataSearchFundCode:data,
            status: {
                ...statusDefault,
                isLoadingSearchFundCode:false,
                isSearchFundCodeSuccess:true,
            }
        };
    }
    case workTypes.FETCH_ACTION_SEARCH_LIST_FUND_CODE_FAILED:{
        const { error} = action.payload
        return{
            ...state,
            statusDefault,
            error:error,
        }
    }
     // update profile

     case workTypes.FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        }
    };
   

    case workTypes.FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            dataCreateDoneFile :data,
            status: {
                ...statusDefault,
                isLoading: false
            }
        };
    }

    case workTypes.FETCH_ACTION_CREATE_DONE_ATTCHMENT_FILES_FAILED:{
        const { error } = action.payload
        return {
            ...state,
            status:statusDefault,
            errors:error
        };
    }
    // 
    case workTypes.FETCH_UPDATE_PROFILE:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true,
            }
        };
    }
    case workTypes.FETCH_UPDATE_PROFILE_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            dataEdit:data,
            status: {
                ...statusDefault,
                isEditProfileSuccess:true,
                isLoading:false,
            }
        };
    }
    case workTypes.FETCH_UPDATE_PROFILE_FAILED:{
        const { error} = action.payload
        return{
            ...state,
            status:statusDefault,
            error:error,
        }
    }
    // reset file
    case workTypes.FETCH_ACTION_GET_DONE_ATTCHMENT_FILES:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading:true,
            }
        };
    }
    case workTypes.FETCH_ACTION_GET_DONE_ATTCHMENT_FILES_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            listFileDone:data.attachment_list,
            status: {
                ...statusDefault,
                isLoading: false,
                isGetListFile:true,
            }
        };
    }

    case workTypes.FETCH_ACTION_GET_DONE_ATTCHMENT_FILES_FAILED:{
        const { error } = action.payload
        return {
            ...state,
            status:statusDefault,
            errors:error
        };
    }
    // 
    case workTypes.FETCH_GET_PARENT_DETAIL:{
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoading: true
            }
        };
    }
    case workTypes.FETCH_GET_PARENT_DETAIL_SUCCESS:{
        const { data } = action.payload
        return {
            ...state,
            dataParentDetail:data,
            status: {
                ...statusDefault,
                isLoading: false
            }
        };
    }
    case workTypes.FETCH_GET_PARENT_DETAIL_FAILED:{
        const { error } = action.payload
        return {
            ...state,
            status:statusDefault,
            errors:error
        };
    }
    // 
    case workTypes.FECTH_RESET_FILES: {
        return{
            ...state,
            listFiles:[],
            status: statusDefault,
        }; 
    }
    //
    case workTypes.FETCH_ADD_CONTENT_PROFILE:{
        const { data } =  action.payload;
        return{
            ...state,
            dataContent:data
        }
    }



    // trinh vuot cap

    case workTypes.FETCH_BYPASS_REJECTION:{
        return{
            ...state,
            status:{
                ...statusDefault,
            isLoadingBypassRejection:true,
            }
        }
    }

    case workTypes.FETCH_BYPASS_REJECTION_SUCCESS:{
        return {
            ...state,
           status:{
               ...statusDefault,
               isLoadingBypassRejection:false,
               isBypassSuccess:true,
           }
        }
    }

    case workTypes.FETCH_BYPASS_REJECTION_FAILED:{
        const { error } = action.payload
        return {
            ...state,
            status:statusDefault,
            errors:error,
        }
    }

    // 

    case workTypes.FETCH_RESET_CONTENT_PROFILE:{
        return{
            ...state,
            dataContent:'',
            status:statusDefault,
        }
    }
    case workTypes.FECTH_RESET_REQUEST_DEPARTMENT:{
        return{
            ...state,
            status:statusDefault,
            dataRequestListDeparment:[],
            detailEvalution:[],
        }
    }
    case workTypes.FETCH_RESET_PARENT_DETAIL:{
        return{
            ...state,
            status:statusDefault,
            dataParentDetail:{},
            dataWorkDetailV2:[],
        }
    }
    // list fund reason
    case workTypes.FETCH_GET_LIST_FUND_REASON:{
        return{
            ...state,
            isLoading:true,
        }
    }
    case workTypes.FETCH_GET_LIST_FUND_REASON_SUCCESS:{
        const { data } = action.payload
        return{
            ...state,
            fundReasons:data.DATA,
            isLoading:false,

        }
    }
    case workTypes.FETCH_GET_LIST_FUND_REASON_FAILED:{
        const { error } = action.payload
        return{
            ...state,
           status:statusDefault,
           erros:error
        }
    }
    //list searching fund reason 
    case workTypes.FETCH_SEARCHING_LIST_FUND_REASON:{
        return{
            ...state,
            isLoading:true,
        }
    }
    case workTypes.FETCH_SEARCHING_LIST_FUND_REASON_SUCESS:{
        const { data } = action.payload
        return{
            ...state,
            dataSearchReason:data.DATA,
            isLoading:false,

        }
    }
    case workTypes.FETCH_SEARCHING_LIST_FUND_REASON_FAILED:{
        const { error } = action.payload
        return{
            ...state,
           status:statusDefault,
           erros:error
        }
    }
    case workTypes.FETCH_RESET_LIST_FUND_REASON:{
        return{
            ...state,
            status:statusDefault,
            dataSearchReason:[],
        }
    }

    case workTypes.FETCH_ACTION_APPROVED_ALL:{
        return{
            ...state,
            status:statusDefault,
            isLoading:true,
        }
    }
    case workTypes.FETCH_ACTION_APPROVED_ALL_SUCCESS:{
        return{
            ...state,
            status:{
                ...statusDefault,
                isReload:true,
                isLoading:false
            },
        }
    }
    case workTypes.FETCH_ACTION_APPROVED_ALL_FAILED:{
        const { error } = action.payload
        return{
            ...state,
            status:statusDefault,
            erros:error
        }
    }
    case workTypes.FETCH_RESET_WORK: {
        return {
            ...state,
            dataCreateWork :{},
            dataCloneWork:{},
            dataListCreated:[],
            dataListReceive:[],
            dataWorkDetail:{},
            dataWorkEvaluate:{},
            dataWorkDetailContent:{},
            dataListWaitingRate:[],
            dataInviteRateTask: {},
            dateDetailSla:{},
            dataWorkList:[],
            dataSLARequest:[],
            dataDetailApprovedInfo:{},
            dataRejectWork:{},
            dataWorkDetailV2:{},
            listFundCode:[],
            dataEdit:null,
            dataParentDetail:{},
            processWork:{},
            dataParentDetail:{},
            dataWorkDetailNewV2:{},
            status: statusDefault
        };
    }
    // reset list fundcode
    case workTypes.FETCH_RESET_LIST_FUND_CODE:{
        return{
            ...state,
            status:statusDefault,
            dataSearchFundCode:[]
        }
    }
    case workTypes.FETCH_RESET_WORK_START:{
        return{
            ...state,
            status:statusDefault,
            dataWorkStart:null
        }
    }
    // 
    default:
        return state;
    }
};

export default reducer;
