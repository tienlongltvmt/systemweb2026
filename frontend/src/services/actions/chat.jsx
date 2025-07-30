import * as chatTypes from '@types/chat';

export const getListChatChannel = (params, history) => ({
    type: chatTypes.FETCH_GET_LIST_CHAT_CHANNEL,
    payload: {
        params,
    },
    history,
});

export const getListChatChannelSuccess = (params) => ({
    type: chatTypes.FETCH_GET_LIST_CHAT_CHANNEL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListChatChannelFailed = (error) => ({
    type: chatTypes.FETCH_GET_LIST_CHAT_CHANNEL_FAILED,
    payload: {
        error,
    },
});
// tạo mới nhóm trao đổi
export const createChatChannel = (params, history) => ({
    type: chatTypes.FETCH_CREATE_CHAT_CHANNEL,
    payload: {
        params,
    },
    history,
});

export const createChatChannelSuccess = (params) => ({
    type: chatTypes.FETCH_CREATE_CHAT_CHANNEL_SUCCESS,
    payload: {
        data: params,
    },
});

export const createChatChannelFailed = (error) => ({
    type: chatTypes.FETCH_CREATE_CHAT_CHANNEL_FAILED,
    payload: {
        error,
    },
});

// Number unread message in room
export const getNumberUnreadRoom = (params, history) => ({
    type: chatTypes.FETCH_NUMBER_UNREAD_MESSAGE_ROOM,
    payload: {
        params,
    },
    history,
});

export const getNumberUnreadRoomSuccess = (params) => ({
    type: chatTypes.FETCH_NUMBER_UNREAD_MESSAGE_ROOM_SUCCESS,
    payload: {
        data: params,
    },
});

export const getNumberUnreadRoomFailed = (error) => ({
    type: chatTypes.FETCH_NUMBER_UNREAD_MESSAGE_ROOM_FAILED,
    payload: {
        error,
    },
});
// Danh sách thành viên nhóm trao đổi
export const getListChatMember = (params, history) => ({
    type: chatTypes.FETCH_LIST_CHAT_MEMBER,
    payload: {
        params,
    },
    history,
});

export const getListChatMemberSuccess = (params) => ({
    type: chatTypes.FETCH_LIST_CHAT_MEMBER_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListChatMemberFailed = (error) => ({
    type: chatTypes.FETCH_LIST_CHAT_MEMBER_FAILED,
    payload: {
        error,
    },
});
// Lấy nội dung trao đổi
export const getMessageReceive = (params, history) => ({
    type: chatTypes.FETCH_MESSAGE_RECEIVE,
    payload: {
        params,
    },
    history,
});

export const getMessageReceiveSuccess = (params) => ({
    type: chatTypes.FETCH_MESSAGE_RECEIVE_SUCCESS,
    payload: {
        data: params,
    },
});

export const getMessageReceiveFailed = (error) => ({
    type: chatTypes.FETCH_MESSAGE_RECEIVE_FAILED,
    payload: {
        error,
    },
});
// Gửi nội dung trao đổi
export const messageSend = (params, history) => ({
    type: chatTypes.FETCH_MESSAGE_SEND,
    payload: {
        params,
    },
    history,
});

export const messageSendSuccess = (params) => ({
    type: chatTypes.FETCH_MESSAGE_SEND_SUCCESS,
    payload: {
        data: params,
    },
});

export const messageSendFailed = (error) => ({
    type: chatTypes.FETCH_MESSAGE_SEND_FAILED,
    payload: {
        error,
    },
});

//danh sach file chia se
export const getFileShared = (params, history) => ({
    type: chatTypes.FETCH_FILE_CHANNEL,
    payload: {
        params,
    },
    history,
});

export const getFileSharedSuccess = (params) => ({
    type: chatTypes.FETCH_FILE_CHANNEL_SUCCESS,
    payload: {
        data: params,
    },
});

export const getFileSharedFailed = (error) => ({
    type: chatTypes.FETCH_FILE_CHANNEL_FAILED,
    payload: {
        error,
    },
});

//Moi member vaof nhom chat
export const inviteMember = (params, history) => ({
    type: chatTypes.FETCH_INVITE_MEMBER_CHANNEL,
    payload: {
        params,
    },
    history,
});

export const inviteMemberSuccess = (params) => ({
    type: chatTypes.FETCH_INVITE_MEMBER_CHANNEL_SUCCESS,
    payload: {
        data: params,
    },
});

export const inviteMemberFailed = (error) => ({
    type: chatTypes.FETCH_INVITE_MEMBER_CHANNEL_FAILED,
    payload: {
        error,
    },
});

//rocket chat 

export const getListChannelRocket = (params, history) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const getListChannelRocketSuccess = (params) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListChannelRocketFailed = (error) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_ROCKET_FAILED,
    payload: {
        error,
    },
});

//login rocket 
export const fetchLoginRocket = (params, history) => ({
    type: chatTypes.FETCH_LOGIN_ROCKET,
    payload: {
        params,
    },
    history,
});

export const fetchLoginRocketSuccess = (params) => ({
    type: chatTypes.FETCH_LOGIN_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const fetchLoginRocketFailed = (error) => ({
    type: chatTypes.FETCH_LOGIN_ROCKET_FAILED,
    payload: {
        error,
    },
});

//create channel
export const fetchCreateChannelRocket = (params, history) => ({
    type: chatTypes.CREATE_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const fetchCreateChannelRocketSuccess = (params) => ({
    type: chatTypes.CREATE_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const fetchCreateChannelRocketFailed = (error) => ({
    type: chatTypes.CREATE_CHANNEL_ROCKET_FAILED,
    payload: {
        error
    },
});

//set topic
export const setTopicChannelRocket = (params, history) => ({
    type: chatTypes.SET_TOPIC_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const setTopicChannelRocketSuccess = (params) => ({
    type: chatTypes.SET_TOPIC_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const setTopicChannelRocketFailed = (error) => ({
    type: chatTypes.SET_TOPIC_CHANNEL_ROCKET_FAILED,
    payload: {
        error,
    },
});

// set description
export const setDescriptionRocket = (params, history) => ({
    type: chatTypes.SET_DESCRIPTION_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const setDescriptionRocketSuccess = (params) => ({
    type: chatTypes.SET_DESCRIPTION_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const setDescriptionRocketFailed = (error) => ({
    type: chatTypes.SET_DESCRIPTION_CHANNEL_ROCKET_FAILED,
    payload: {
        error,
    },
});
//invite memeber channel
export const inviteMemberChannelRocket = (params, history) => ({
    type: chatTypes.INVITE_MEMBERS_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const inviteMemberChannelSuccess = (params) => ({
    type: chatTypes.INVITE_MEMBERS_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const inviteMemberChannelFailed = (error) => ({
    type: chatTypes.INVITE_MEMBERS_CHANNEL_ROCKET_FAILED,
    payload: {
        error,
    },
});

//list member channel
export const getListMemberChannelRocket = (params, history) => ({
    type: chatTypes.GET_MEMBER_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const getListMemberChannelRocketSuccess = (params) => ({
    type: chatTypes.GET_MEMBER_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListMemberChannelRocketFailed = (error) => ({
    type: chatTypes.GET_MEMBER_CHANNEL_ROCKET_FAILED,
    payload: {
        error,
    },
});

// list file share channel
export const getFileShareChannelRocket = (params, history) => ({
    type: chatTypes.GET_FILE_SHARE_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const getFileShareChannelSuccess = (params) => ({
    type: chatTypes.GET_FILE_SHARE_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const getFileShareChannelFailed = (error) => ({
    type: chatTypes.GET_FILE_SHARE_CHANNEL_ROCKET_FAILED,
    payload: {
        error,
    },
});

// list all member rocket
export const getAllMemberRocket = (params, history) => ({
    type: chatTypes.GET_ALL_MEMBER_ROCKET,
    payload: {
        params,
    },
    history,
});

export const getAllMemberRocketSuccess = (params) => ({
    type: chatTypes.GET_ALL_MEMBER_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const getAllMemberRocketFailed = (error) => ({
    type: chatTypes.GET_ALL_MEMBER_ROCKET_FAILED,
    payload: {
        error,
    },
});
//search member rocket
export const searchMemberRocket = (params, history) => ({
    type: chatTypes.SEARCH_MEMBERS_ROCKET,
    payload: {
        params,
    },
    history,
});

export const searchMemberRocketSuccess = (params) => ({
    type: chatTypes.SEARCH_MEMBERS_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const searchMemberRocketFailed = (error) => ({
    type: chatTypes.SEARCH_MEMBERS_ROCKET_FAILED,
    payload: {
        error,
    },
});

//logout rocket chat 
export const logoutRocket = (params, history) => ({
    type: chatTypes.FETCH_LOGOUT_ROCKET,
    payload: {
        params,
    },
    history,
});

export const logoutRocketSuccess = (params) => ({
    type: chatTypes.FETCH_LOGOUT_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const logoutRocketFailed = (error) => ({
    type: chatTypes.FETCH_LOGOUT_ROCKET_FAILED,
    payload: {
        error,
    },
});

//fetch all channel by user rocket chat 
export const fetchAllChannelRocket = (params, history) => ({
    type: chatTypes.FETCH_ALL_CHANNEL_ROCKET,
    payload: {
        params,
    },
    history,
});

export const fetchAllChannelRocketSuccess = (params) => ({
    type: chatTypes.FETCH_ALL_CHANNEL_ROCKET_SUCCESS,
    payload: {
        data: params,
    },
});

export const fetchAllChannelRocketFailed = (error) => ({
    type: chatTypes.FETCH_ALL_CHANNEL_ROCKET_FAILED,
    payload: {
        error,
    },
});
//rocket channel join 
export const getListChannelJoin = (params, history) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_JOIN,
    payload: {
        params,
    },
    history,
});

export const getListChannelJoinSuccess = (params) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_JOIN_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListChannelJoinFailed = (error) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_JOIN_FAILED,
    payload: {
        error,
    },
});

//get list channel by work
export const getListChannelWork = (params, history) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_WORKS,
    payload: {
        params,
    },
    history,
});

export const getListChannelWorkSuccess = (params) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_WORKS_SUCCESS,
    payload: {
        data: params,
    },
});

export const getListChannelWorkFailed = (error) => ({
    type: chatTypes.FETCH_LIST_CHANNEL_WORKS_FAILED,
    payload: {
        error,
    },
});

//save channel selected
export const updateChannelSelectedLocal= (params) => ({
    type: chatTypes.UPDATE_CHANNEL_SELECTED_LOCAL,
    payload: {
        params,
    },
});

//save size widget rocket chat
export const updateSizeWidgetLocal= (params) => ({
    type: chatTypes.UPDATE_SIZE_WIDGET_LOCAL,
    payload: {
        params,
    },
});

//update listchannel rocket local
export const updateListChannelRocketLocal= (params) => ({
    type: chatTypes.UPDATE_LIST_CHANNEL_ROCKET_LOCAL,
    payload: {
        params,
    },
});
