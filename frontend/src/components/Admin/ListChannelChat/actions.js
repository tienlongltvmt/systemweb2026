// import { searchStaffApi} from '@services/apis/search';
import { 
    createChannelRocketApi,
    getAllMemberRocketApi,
    getListChannelJoinedRocketApi,
    createDirectRocketApi,
    getListDirectRocketApi
} from '@services/apis/chat';
import { axiosBodyToAPI } from '@services/axiosServices';

export const getChatStaffList =async(payload) =>{
    try{
        // const response = await searchStaffApi(params);
        const response = await axiosBodyToAPI(
            'POST',
            `${process.env.URL_API}/v2/common/res.users/get_users_chat`,
            payload
          );
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // return data.result.list_result || [];
                return data.result.DATA.records || [];
            } else {
                return [];
            }
        }

    }catch(ex){
        console.log("getChatStaffList_ex",ex);
        return [];

    } 
}

export const getStaffList =async(payload) =>{
    try{
        // const response = await searchStaffApi(params);
        const response = await axiosBodyToAPI(
            'POST',
            `${process.env.URL_API}/v2/common/res.users/get_users`,
            payload
          );
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                // return data.result.list_result || [];
                return data.result.DATA.records || [];
            } else {
                return [];
            }
        }

    }catch(ex){
        console.log("getStaffList_ex",ex);
        return [];

    } 
}

export const createChannelRocketChat =async(params) =>{
    try{
        const response = await createChannelRocketApi(params);
        const {status, data} = response;
        if (status === 200) {
           return data;
        }else{
            // for case 400, ex "error-duplicate-channel-name"
            const {response:{data}} = response;
            return data;
        }

    }catch(ex){
        console.log("createChannnelRocketChat_ex",ex);
        return ex;

    } 
}

export const createDirectRocketChat = async(params) =>{
    try{
        const response = await createDirectRocketApi(params);
        const {status, data} = response;
        if (status === 200) {
           return data;
        }else{
            const {response:{data}} = response;
            return data;
        }

    }catch(ex){
        console.log("createDirectRocketChat_ex",ex);
        return ex;

    } 
}


export const getListMemberByEmail = async(list_user)=>{
    try{
        const response = await getAllMemberRocketApi({
            fields:{
                active:false,
                name:false,
                roles:false,
                avatarETag:false
            },
            query:{
                'emails.address':{
                    '$in':list_user
                }
            }
        });
      return  response?.data?.users || [];
    }catch(ex){
        console.log("getListMemberByEmail_ex",ex);
        return [];

    }
    
  };

export const getAllChannelRocket = async(params)=>{
    try{
        const response = await getListChannelJoinedRocketApi(params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.success) {
               return data.groups || [];
            } else {
                // yield put(fetchAllChannelRocketFailed(data.success));
                // yield put(fetchError(data.success));
            }
        } else {
            // yield put(fetchAllChannelRocketFailed(data.success));
        }
        return [];
    }catch(ex){
        console.log("getAllChannelRocket_ex",ex);
        return [];

    }
    
  };

  export const getAllDirectRocket = async(params)=>{
    try{
        const response = await getListDirectRocketApi(params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.success) {
               return data.ims || [];
            }
        } 
        return [];
    }catch(ex){
        console.log("getAllDirectRocket_ex",ex);
        return [];

    }
    
  };