
import * as chatTypes from '@types/chat';
import { toastSuccess,toastFail} from '@commons/utils';

const initialState = {
    errors: null,
    status:{
        isGetListChatChannel:false,
        isCreateChatChannel: false,
        isGetListChatMember: false,
        isGetMessageReceive: false,
        isMessageSend: false,
        isCreatedChannel:false,
        isLogoutRocket:false,
        isGetAllChannelRocket:false,
        isGetChannelJoin: false,
        isDuplicateNameChannel:false

    },
    dataListChannelJoin: [],
    dataListChatChannel:[],
    dataMessageReceive:[],
    dataListChatMember:[],
    dataListFileShared:[],
    dataLogin:{},
    dataCreateChannel:{},
    countTotalChannelRocket:false,
    listMemberRocket:[],
    dataSearchMemberRocket:[],
    dataListFileShareRocket:[],
    listChannelsSelected:[],
    listAllChannelRocket:[],
    countAllChannelRocket:false,
    isMaximizeWidget: false,
    listChannelByWork: [],
    totalChannelByWork:false
};
const statusDefault = {
    isGetListChatChannel: false,
    isCreateChatChannel: false,
    isGetListChatMember: false,
    isGetMessageReceive: false,
    isMessageSend: false,
    isCreatedChannel:false,
    isLogoutRocket:false,
    isGetAllChannelRocket:false,
    isGetChannelJoin: false,
    isDuplicateNameChannel:false

};
const reducer = (state = initialState, action) => {
    switch (action.type) {
  
    case chatTypes.FETCH_GET_LIST_CHAT_CHANNEL: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isGetListChatChannel:true}
        };
    }
    case chatTypes.FETCH_GET_LIST_CHAT_CHANNEL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListChatChannel: data.list_channel,
            status:{
                isGetListChatChannel:false
            }
        };
    }
    case chatTypes.FETCH_GET_LIST_CHAT_CHANNEL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // tạo mối nhóm trao đổi
    case chatTypes.FETCH_CREATE_CHAT_CHANNEL: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case chatTypes.FETCH_CREATE_CHAT_CHANNEL_SUCCESS: {
        toastSuccess('Tạo nhóm  trao đổi thành công');
        const { data } = action.payload;
        return {
            ...state,
            dataCreateChatChannel: data,
            status:{
                isCreateChatChannel:true
            }
        };
    }
    case chatTypes.FETCH_CREATE_CHAT_CHANNEL_FAILED: {
        const { error } = action.payload;
        toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Danh sách thành viên nhóm trao đổi
    case chatTypes.FETCH_LIST_CHAT_MEMBER: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case chatTypes.FETCH_LIST_CHAT_MEMBER_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListChatMember: data?.list_member_channel,
            status:{
                isGetListChatMember:true
            }
        };
    }
    case chatTypes.FETCH_LIST_CHAT_MEMBER_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Lấy nội dung trao đổi
    case chatTypes.FETCH_MESSAGE_RECEIVE: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case chatTypes.FETCH_MESSAGE_RECEIVE_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataMessageReceive: data?.list_messages_order,
            status:{
                isGetMessageReceive:true
            }
        };
    }
    case chatTypes.FETCH_MESSAGE_RECEIVE_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    // Gửi nội dung trao đổi
    case chatTypes.FETCH_MESSAGE_SEND: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case chatTypes.FETCH_MESSAGE_SEND_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataMessageSend: data,
            status:{
                isMessageSend:true
            }
        };
    }
    case chatTypes.FETCH_MESSAGE_SEND_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // Lasy danh sach file chia se
    case chatTypes.FETCH_FILE_CHANNEL: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case chatTypes.FETCH_FILE_CHANNEL_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListFileShared: data?.list_attachment_url,
            status:statusDefault
        };
    }
    case chatTypes.FETCH_FILE_CHANNEL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // Moi member vao phong
    case chatTypes.FETCH_INVITE_MEMBER_CHANNEL: {
        return {
            ...state,
            status: statusDefault
        };
    }
    case chatTypes.FETCH_INVITE_MEMBER_CHANNEL_SUCCESS: {
        toastSuccess('Bạn đã thêm thành viên vào nhóm trao đổi');
        const { data } = action.payload;
        return {
            ...state,
            status:statusDefault
        };
    }
    case chatTypes.FETCH_INVITE_MEMBER_CHANNEL_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //rocket chat 
    case chatTypes.FETCH_LIST_CHANNEL_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
                isGetListChatChannel:true
            }
        };
    }
    case chatTypes.FETCH_LIST_CHANNEL_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataListChatChannel: data.groups,
            // dataListChatChannel: data.channels,
            countTotalChannelRocket:data?.total,
            status:{
                isGetListChatChannel:false
            }
        };
    }
    case chatTypes.FETCH_LIST_CHANNEL_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    
    //login rocket chat 
    case chatTypes.FETCH_LOGIN_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.FETCH_LOGIN_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataLogin: data.data,
        };
    }
    case chatTypes.FETCH_LOGIN_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
     //create channel 
     case chatTypes.CREATE_CHANNEL_ROCKET: {
        return {
            ...state,
            dataCreateChannel:false,
            status: statusDefault
        };
    }
    case chatTypes.CREATE_CHANNEL_ROCKET_SUCCESS: {
        toastSuccess("Bạn đã tạo mới nhóm trao đổi thành công")
        const { data } = action.payload;
        return {
            ...state,
            dataCreateChannel: data?.group,
            status:{
                isCreatedChannel:true
            }
        };
    }
    case chatTypes.CREATE_CHANNEL_ROCKET_FAILED: {
        const { error } = action.payload;
        if(error?.errorType !== 'error-duplicate-channel-name'){
            toastFail("Bạn đã tạo mới nhóm trao đổi thất bại");
        }
        return {
            ...state,
            errors: error,
            status: {
                ...statusDefault,
                isDuplicateNameChannel:error?.errorType == 'error-duplicate-channel-name' ? true :false
            }
        };
    }

    //set topic rocket chat 
    case chatTypes.SET_TOPIC_CHANNEL_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.SET_TOPIC_CHANNEL_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
        };
    }
    case chatTypes.SET_TOPIC_CHANNEL_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    // set description 
    case chatTypes.SET_DESCRIPTION_CHANNEL_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.SET_DESCRIPTION_CHANNEL_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
        };
    }
    case chatTypes.SET_DESCRIPTION_CHANNEL_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //invite member
    case chatTypes.INVITE_MEMBERS_CHANNEL_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.INVITE_MEMBERS_CHANNEL_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
        };
    }
    case chatTypes.INVITE_MEMBERS_CHANNEL_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //list member channel
    case chatTypes.GET_MEMBER_CHANNEL_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.GET_MEMBER_CHANNEL_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
        };
    }
    case chatTypes.GET_MEMBER_CHANNEL_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //file share channel
    case chatTypes.GET_FILE_SHARE_CHANNEL_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.GET_FILE_SHARE_CHANNEL_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
        };
    }
    case chatTypes.GET_FILE_SHARE_CHANNEL_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //all member rocket
    case chatTypes.GET_ALL_MEMBER_ROCKET: {
        return {
            ...state,
            listMemberRocket:[],
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.GET_ALL_MEMBER_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            listMemberRocket:data?.users
        };
    }
    case chatTypes.GET_ALL_MEMBER_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
    //search member
    case chatTypes.SEARCH_MEMBERS_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.SEARCH_MEMBERS_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            dataSearchMemberRocket:data?.items
        };
    }
    case chatTypes.SEARCH_MEMBERS_ROCKET_FAILED: {
        const { error } = action.payload;
        // toastFail(error.MESSAGE);
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }

    //logout rocket chat
    case chatTypes.FETCH_LOGOUT_ROCKET: {
        return {
            ...state,
            status: {
                ...statusDefault,
            }
        };
    }
    case chatTypes.FETCH_LOGOUT_ROCKET_SUCCESS: {
        const { data } = action.payload;
        return {
            ...state,
            status:{
                ...statusDefault,
                isLogoutRocket:true
            }
        };
    }
    case chatTypes.FETCH_LOGOUT_ROCKET_FAILED: {
        const { error } = action.payload;
        return {
            ...state,
            errors: error,
            status: statusDefault
        };
    }
//list all channel rocket 
case chatTypes.FETCH_ALL_CHANNEL_ROCKET: {
    return {
        ...state,
        status: {
            ...statusDefault,
            isGetAllChannelRocket:false
        }
    };
}
case chatTypes.FETCH_ALL_CHANNEL_ROCKET_SUCCESS: {
    const { data } = action.payload;
    return {
        ...state,
        listAllChannelRocket:data?.groups,
        // listAllChannelRocket:data?.channels,
        countAllChannelRocket:data?.total,
        status:{
            ...statusDefault,
            isGetAllChannelRocket:true
        }
    };
}
case chatTypes.FETCH_ALL_CHANNEL_ROCKET_FAILED: {
    const { error } = action.payload;
    return {
        ...state,
        errors: error,
        status: statusDefault
    };
}
// channel join
case chatTypes.FETCH_LIST_CHANNEL_JOIN: {
    return {
        ...state,
        status: statusDefault
    };
}
case chatTypes.FETCH_LIST_CHANNEL_JOIN_SUCCESS: {
    const { data } = action.payload;
    return {
        ...state,
        dataListChannelJoin: data.groups,
        // dataListChannelJoin: data.channels,
        totalChannelJoin: data?.total,
        status: {
            ...statusDefault,
            isGetChannelJoin:true
        }
    };
}
case chatTypes.FETCH_LIST_CHANNEL_JOIN_FAILED: {
    const { error } = action.payload;
    return {
        ...state,
        errors: error,
        status: statusDefault
    };
}
//get list channel by work
    case chatTypes.FETCH_LIST_CHANNEL_WORKS: {
    return {
        ...state,
        status: statusDefault
    };
}
case chatTypes.FETCH_LIST_CHANNEL_WORKS_SUCCESS: {
    const { data } = action.payload;
    return {
        ...state,
        dataListChatChannel: data.channels,
        // dataListChannelJoin: data.channels,
        totalChannelByWork: data?.total,
        status: {
            ...statusDefault,
            // isGetChannelJoin:true
        }
    };
}
case chatTypes.FETCH_LIST_CHANNEL_WORKS_FAILED: {
    const { error } = action.payload;
    return {
        ...state,
        errors: error,
        status: statusDefault
    };
        }
//            
    //save channel selected local
    case chatTypes.UPDATE_CHANNEL_SELECTED_LOCAL: {
        const { params } = action.payload;
        return {
            ...state,
            listChannelsSelected:params
        };
    }

    // //save size widget local 
    case chatTypes.UPDATE_SIZE_WIDGET_LOCAL: {
        const { params } = action.payload;
        return {
            ...state,
            isMaximizeWidget:params
        };
    }
    
//update list channel rocket local
    case chatTypes.UPDATE_LIST_CHANNEL_ROCKET_LOCAL: {
        const { params } = action.payload;
        return {
            ...state,
            listAllChannelRocket:params
        };
    }
         //   
    default:
        return state;
    }
};

export default reducer;
