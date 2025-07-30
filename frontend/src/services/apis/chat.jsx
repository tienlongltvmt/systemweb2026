import { axiosBodyToAPI,axiosFormDataBodyToAPI ,sendQueryChatToAPI,getTokenRocketAPI,} from '@services/axiosServices';
import { API_CREATE_CHAT_CHANNEL, API_LIST_CHAT_CHANNEL, API_LIST_CHAT_MEMBER,
    API_MESSAGE_RECEIVE, API_LIST_FILE_CHANNEL,API_INVITE_MEMBER_CHANNEL,
    API_MESSAGE_SEND,API_DOWNLOAD_FILE_CHAT,API_LIST_CHANNEL_ROCKET,API_FETCH_MESSAGE_ROCKET,
    API_GET_AVATAR_USER_ROCKET,API_LOGIN_ROCKET,API_CREATE_CHANNEL_ROCKET,
    API_SET_TOPIC_CHANNEL_ROCKET,API_SET_DESCRIPTION_CHANNEL_ROCKET,API_INVITE_MEMBERS_CHANNEL_ROCKET,
    API_GET_FILES_CHANNEL_ROCKET,API_GET_MEMBERS_CHANNEL_ROCKET,API_GET_ALL_MEMBERS_ROCKET,
    API_LOGIN_ROCKET_BY_AZURE_TOKEN,API_SEARCH_MEMBERS_ROCKET,API_LOGOUT_ROCKET,
    API_LIST_CHANNEL_JOINED_ROCKET, API_GET_UNREAD_CHANNEL_ROCKET, API_LIST_CHANNEL_WORK_ROCKET,
    API_CREATE_DIRECT_ROCKET,API_LIST_DIRECT_ROCKET,API_PUSH_TOKEN_CHAT,API_MARK_CHANNEL_AS_READ
    
} from '@types/apiEndPoint';

export const getListChatChannelApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_CHAT_CHANNEL, data);
    // return sendQueryChatToAPI('GET', API_LIST_CHAT_CHANNEL,null, data);
};
export const createChatChannelApi = (data) => {
    return axiosBodyToAPI('POST', API_CREATE_CHAT_CHANNEL, data);
};
export const getListChatMemberApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_CHAT_MEMBER, data);
};
export const getMessageReceiveApi = (data) => {
    return axiosBodyToAPI('POST', API_MESSAGE_RECEIVE, data);
};

export const getFileSharedApi = (data) => {
    return axiosBodyToAPI('POST', API_LIST_FILE_CHANNEL, data);
};

export const inviteMemberApi = (data) => {
    return axiosBodyToAPI('POST', API_INVITE_MEMBER_CHANNEL, data);
};

export const getMessageSendApi = (data) => {
    const {login, channel_id, message,files} = data;
    // eslint-disable-next-line no-undef
    const formDataComment = new FormData();
    formDataComment.append('login', login);
    formDataComment.append('channel_id', channel_id);
    formDataComment.append('message', message);
    for (let i = 0; i < files.length; i++) {
        formDataComment.append('file', files[i]);
    }
    return axiosFormDataBodyToAPI('POST', API_MESSAGE_SEND, formDataComment);
};

export const downloadFileApi = (data) => {
    return axiosBodyToAPI('POST', API_DOWNLOAD_FILE_CHAT, data);
};

//rocket chat 

//list channel 
export const getListChannelRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_LIST_CHANNEL_ROCKET,null, data);
};

//list channel joined
export const getListChannelJoinedRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_LIST_CHANNEL_JOINED_ROCKET,null, data);
};

export const getMessageChannelRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_FETCH_MESSAGE_ROCKET,null, data);
};

export const getAvatarUserRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_GET_AVATAR_USER_ROCKET,null, data);
};

//login
export const getLoginRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_LOGIN_ROCKET,data, null);
};

//create channel
export const createChannelRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_CREATE_CHANNEL_ROCKET,data, null);
};

// set topic
export const setTopicChannelRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_SET_TOPIC_CHANNEL_ROCKET,data, null);
};

// set description
export const setDescriptionChannelRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_SET_DESCRIPTION_CHANNEL_ROCKET,data, null);
};

//invite members
export const inviteMembersChannelRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_INVITE_MEMBERS_CHANNEL_ROCKET,data, null);
};

//members channel
export const getMembersChannelRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_GET_MEMBERS_CHANNEL_ROCKET,null, data);
};

//file share rocket
export const getFileShareChannelRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_GET_FILES_CHANNEL_ROCKET,null, data);
};

//list all member rocket chat
export const getAllMemberRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_GET_ALL_MEMBERS_ROCKET,null, data);
};

//login rocket chat by azure token
export const getLoginRocketByTokenApi = (data) => {
    return getTokenRocketAPI(API_LOGIN_ROCKET_BY_AZURE_TOKEN,data);
};

//search member rocket
export const searchMemberRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_SEARCH_MEMBERS_ROCKET,null, data);
};

//get number message unread in room
export const getNumberUnreadRoomApi = (data) => {
    return sendQueryChatToAPI('GET', API_GET_UNREAD_CHANNEL_ROCKET,null, data);
};

//logout rocket chat 
export const logoutRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_LOGOUT_ROCKET,data, null);
};

//get list channel work 
export const listChannelWorkApi = (data) => {
    return sendQueryChatToAPI('GET', API_LIST_CHANNEL_WORK_ROCKET, null,data);
};

//create direct
export const createDirectRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_CREATE_DIRECT_ROCKET,data, null);
};

//list direct
export const getListDirectRocketApi = (data) => {
    return sendQueryChatToAPI('GET', API_LIST_DIRECT_ROCKET,null, data);
};

//https://developer.rocket.chat/reference/api/rest-api/endpoints/team-collaboration-endpoints/push-token-endpoints/push-token
export const pushTokenRocketApi = (data) => {
    return sendQueryChatToAPI('POST', API_PUSH_TOKEN_CHAT,data, null);
};

export const markChannelAsRead = (data) => {
    return sendQueryChatToAPI('POST', API_MARK_CHANNEL_AS_READ,data, null);
}