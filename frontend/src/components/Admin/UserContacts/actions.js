import { API_END_POINT } from '@services/types/apiEndPoint';
import { axiosBodyToAPI } from "@services/axiosServices";
import { toastFail } from '@commons/utils';
import { commonApi } from '@services/apis/common';
    
export const getDataRank = (payload) => {    
    const url= `${API_END_POINT}/v2/common/hr.employee.rank.group/list_rank_group`
    return axiosBodyToAPI('POST',url, payload)
        .then(res => {
            const { data = {} } = res;
            if(data?.result?.RESULT === 'SUCCESS'){
                return data?.result?.DATA.records || [];
            }else{
                toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Lấy thông tin cấp bậc thất bại')
                return [];
            }
        })
        .catch(err => {
            const { data = {} }  = err
            const { error = {}} = data
            toastFail(error?.result.MESSAGE ? error?.result.MESSAGE : 'Đã có lỗi xảy ra khi lấy thông tin cấp bậc')
            return [];
        })   
}

export const handleCommon = async (payload) => { 
    try{
        const response = await  commonApi(payload);
        const { data = {} } = response;
        if (data?.result?.RESULT === 'SUCCESS') {
            return data?.result?.DATA || {};
        } else {
            toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Lấy danh sách danh bạ thất bại');
            return {};
        }
    }catch(err){
        const { data = {} } = err;
        const { error = {} } = data;
        toastFail(error?.result.MESSAGE ? error?.result.MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách danh bạ');
        return {};
    }
};