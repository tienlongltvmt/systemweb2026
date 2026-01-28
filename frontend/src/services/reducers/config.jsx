import * as configInfoTypes from '@services/types/config';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isGetConfigInfo:false,
        isGetUrgencyConfig: false,
        isGetImpactConfig: false,
        isGetAttributeConfig: false,
        isGetDeadline: false,
        isGetServiceInfo:false,
        isLoadingGetServiceInfo:false,
    },
    dataUrgencyConfig:[],
    dataImpactConfig:[],
    dataAttributeConfig:[],
    dataServiceConfig:[],
};
const statusDefault = {
    isGetConfigInfo: false,
    isGetUrgencyConfig: false,
    isGetImpactConfig: false,
    isGetAttributeConfig: false,
    isGetDeadline: false,
    isGetServiceInfo:false,
    isLoadingGetServiceInfo:false,
};
const reducer = (state = initialState, action) => {
    switch (action.type) {
    // thông tin cấu hình
    case configInfoTypes.FETCH_GET_CONFIG_INFO: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case configInfoTypes.FETCH_GET_CONFIG_INFO_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataConfigInfo: data.info_request,
            status:{
                isGetConfigInfo:true
            }
        };
    }
    case configInfoTypes.FETCH_GET_CONFIG_INFO_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // TODO security ??
    // Lấy cấu hình thuộc tính, mức độ ưu tiên, bảo mật, quan trọng
    // khi hiển thị thuộc tính thì call api này và điền "config_type" = "attribute"
    // khi hiển thị mức độ quan trọng thì call api này và điền "config_type" = "impact" => default_impact
    // khi hiển thị mức độ ưu tiên thì call api này và điền "config_type" = "urgency" => default_urgency
    case configInfoTypes.FETCH_GET_URGENCY_CONFIG: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case configInfoTypes.FETCH_GET_URGENCY_CONFIG_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataUrgencyConfig: data.default_urgency,
            status:{
                isGetUrgencyConfig:true
            }
        };
    }
    case configInfoTypes.FETCH_GET_URGENCY_CONFIG_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case configInfoTypes.FETCH_GET_IMPACT_CONFIG: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case configInfoTypes.FETCH_GET_IMPACT_CONFIG_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataImpactConfig: data.default_impact,
            status:{
                isGetImpactConfig:true
            }
        };
    }
    case configInfoTypes.FETCH_GET_IMPACT_CONFIG_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    case configInfoTypes.FETCH_GET_ATTRIBUTE_CONFIG: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case configInfoTypes.FETCH_GET_ATTRIBUTE_CONFIG_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataAttributeConfig: data.attribute,
            status:{
                isGetAttributeConfig:true
            }
        };
    }
    case configInfoTypes.FETCH_GET_ATTRIBUTE_CONFIG_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // get deadline 
    case configInfoTypes.FETCH_GET_DEADLINE_DATE: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case configInfoTypes.FETCH_GET_DEADLINE_DATE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataDeadline: data.deadline_date,
            dataBasFromDate:data.bas_from_date,
            status:{
                ...statusDefault,
                isGetDeadline:true
            },
            performance_standard: data.performance_standard,
            counter_unit: data.counter_unit,
            counter_unit_name: data.counter_unit?.name,
            sla_normal: data.sla_normal,
            assignment_rule_config_id: data.assignment_rule_config_id,
        };
    }
    case configInfoTypes.FETCH_GET_DEADLINE_DATE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // reset 
    case configInfoTypes.FETCH_RESET_CONFIG: {
        return {
            ...initialState,
            dataConfigInfo: state.dataConfigInfo,
            dataServiceConfig: state.dataServiceConfig,
            performance_standard: null,
            counter_unit: null,
            counter_unit_name: null,
            sla_normal: null,
        };
    }
    // service
    case configInfoTypes.FETCH_GET_SERVICE_INFO: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isLoadingGetServiceInfo: true,
            }
        };
    }
    case configInfoTypes.FETCH_GET_SERVICE_INFO_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataServiceConfig: data.list_service,
            status:{
                isGetServiceInfo:true,
                isLoadingGetServiceInfo: false,
            }
        };
    }

    // fetch reset urgency impact
    case configInfoTypes.FETCH_RESET_DEFAULT_IMPACT_URGENCY:{
        return{
            ...state,
            status:statusDefault,
            dataUrgencyConfig:[],
            dataImpactConfig:[],
            dataDeadline:[],
            dataBasFromDate:[],
        }
    }

    case configInfoTypes.FETCH_GET_SERVICE_INFO_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    case configInfoTypes.FETCH_RESET_DEADLINE_DATE:{
        return{
            ...state,
            status:statusDefault,
            dataDeadline:[],
            dataBasFromDate:[],
        }
    }

    case configInfoTypes.SET_PERFORMANCE_STANDARD_NULL:{
        return{
            ...state,
            performance_standard: null,
            assignment_rule_config_id: 0,
        }
    }

    default:
        return state;
    }
};

export default reducer;
