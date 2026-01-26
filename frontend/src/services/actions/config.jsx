import * as configInfoTypes from '@services/types/config';
export const getConfigInfo = (params, history) => ({
    type: configInfoTypes.FETCH_GET_CONFIG_INFO,
    payload: {
        params,
    },
    history,
});

export const getConfigInfoSuccess = (params) => ({
    type: configInfoTypes.FETCH_GET_CONFIG_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getConfigInfoFailed = (error) => ({
    type: configInfoTypes.FETCH_GET_CONFIG_INFO_FAILED,
    payload: {
        error,
    },
});
// Lấy cấu hình thuộc tính, mức độ ưu tiên, bảo mật, quan trọng
export const getUrgencyConfig = (params, history) => ({
    type: configInfoTypes.FETCH_GET_URGENCY_CONFIG,
    payload: {
        params,
    },
    history,
});

export const getUrgencyConfigSuccess = (params) => ({
    type: configInfoTypes.FETCH_GET_URGENCY_CONFIG_SUCCESS,
    payload: {
        data: params,
    },
});

export const getUrgencyConfigFailed = (error) => ({
    type: configInfoTypes.FETCH_GET_URGENCY_CONFIG_FAILED,
    payload: {
        error,
    },
});
export const getImpactConfig = (params, history) => ({
    type: configInfoTypes.FETCH_GET_IMPACT_CONFIG,
    payload: {
        params,
    },
    history,
});

export const getImpactConfigSuccess = (params) => ({
    type: configInfoTypes.FETCH_GET_IMPACT_CONFIG_SUCCESS,
    payload: {
        data: params,
    },
});

export const getImpactConfigFailed = (error) => ({
    type: configInfoTypes.FETCH_GET_IMPACT_CONFIG_FAILED,
    payload: {
        error,
    },
});
export const getAttributeConfig = (params, history) => ({
    type: configInfoTypes.FETCH_GET_ATTRIBUTE_CONFIG,
    payload: {
        params,
    },
    history,
});

export const getAttributeConfigSuccess = (params) => ({
    type: configInfoTypes.FETCH_GET_ATTRIBUTE_CONFIG_SUCCESS,
    payload: {
        data: params,
    },
});

export const getAttributeConfigFailed = (error) => ({
    type: configInfoTypes.FETCH_GET_ATTRIBUTE_CONFIG_FAILED,
    payload: {
        error,
    },
});

// get deadline

export const getDeadline = (params, history) => ({
    type: configInfoTypes.FETCH_GET_DEADLINE_DATE,
    payload: {
        params,
    },
    history,
});

export const getDeadlineSuccess = (params) => ({
    type: configInfoTypes.FETCH_GET_DEADLINE_DATE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getDeadlineFailed = (error) => ({
    type: configInfoTypes.FETCH_GET_DEADLINE_DATE_FAILED,
    payload: {
        error,
    },
});
// reset
export const resetConfig = (params, history) => ({
    type: configInfoTypes.FETCH_RESET_CONFIG,
    payload: {
        params,
    },
    history,
});
//service
export const getServiceInfo = (params, history) => ({
    type: configInfoTypes.FETCH_GET_SERVICE_INFO,
    payload: {
        params,
    },
    history,
});

export const getServiceInfoSuccess = (params) => ({
    type: configInfoTypes.FETCH_GET_SERVICE_INFO_SUCCESS,
    payload: {
        data: params,
    },
});

export const getServiceInfoFailed = (error) => ({
    type: configInfoTypes.FETCH_GET_SERVICE_INFO_FAILED,
    payload: {
        error,
    },
});


export const actionResetDefaultImpactUrgency = p =>({
    type: configInfoTypes.FETCH_RESET_DEFAULT_IMPACT_URGENCY,
    payload:{
        p
    }
})

export const actionResetDeadline = p =>({
    type: configInfoTypes.FETCH_RESET_DEADLINE_DATE,
    payload:{
        p
    }
})

export const setPerformanceStandardNull = () => ({
    type: configInfoTypes.SET_PERFORMANCE_STANDARD_NULL,
});
