import { fetchError } from '@actions/common';
import { createChatChannelFailed, createChatChannelSuccess, 
    getListChatChannelFailed, getListChatChannelSuccess, getListChatMemberFailed, getListChatMemberSuccess, 
    getMessageReceiveFailed, getMessageReceiveSuccess, messageSendFailed, messageSendSuccess,
    getFileSharedSuccess,getFileSharedFailed,
    inviteMemberSuccess,inviteMemberFailed,
    getListChannelRocketSuccess,getListChannelRocketFailed,
    fetchLoginRocketSuccess,fetchLoginRocketFailed,
    fetchCreateChannelRocketSuccess,fetchCreateChannelRocketFailed,
    setTopicChannelRocketSuccess,setTopicChannelRocketFailed,
    setDescriptionRocketSuccess,setDescriptionRocketFailed,
    inviteMemberChannelSuccess,inviteMemberChannelFailed,
    getListMemberChannelRocketSuccess,getListMemberChannelRocketFailed,
    getFileShareChannelSuccess,getFileShareChannelFailed,
    getAllMemberRocketSuccess,getAllMemberRocketFailed,
    searchMemberRocketSuccess,searchMemberRocketFailed,
    logoutRocketSuccess,logoutRocketFailed,
    fetchAllChannelRocketSuccess,fetchAllChannelRocketFailed, getListChannelJoinSuccess, getListChannelJoinFailed,
    getNumberUnreadRoomSuccess, getNumberUnreadRoomFailed,
getListChannelWorkSuccess,getListChannelWorkFailed
} from '@services/actions/chat';
import { createChatChannelApi, getListChatChannelApi, getListChatMemberApi,
    getMessageReceiveApi,getMessageSendApi,
    getFileSharedApi,inviteMemberApi,
    getListChannelRocketApi,getLoginRocketApi,createChannelRocketApi,setTopicChannelRocketApi,
    setDescriptionChannelRocketApi,inviteMembersChannelRocketApi,
    getMembersChannelRocketApi,getFileShareChannelRocketApi,getAllMemberRocketApi,
    searchMemberRocketApi, logoutRocketApi, getListChannelJoinedRocketApi, getNumberUnreadRoomApi,
    listChannelWorkApi
} from '@services/apis/chat';
import { FETCH_CREATE_CHAT_CHANNEL, FETCH_GET_LIST_CHAT_CHANNEL, 
    FETCH_LIST_CHAT_MEMBER, FETCH_MESSAGE_RECEIVE, FETCH_MESSAGE_SEND,
    FETCH_INVITE_MEMBER_CHANNEL,FETCH_FILE_CHANNEL,FETCH_LIST_CHANNEL_ROCKET,
    FETCH_LOGIN_ROCKET,SET_DESCRIPTION_CHANNEL_ROCKET,SET_TOPIC_CHANNEL_ROCKET,
    CREATE_CHANNEL_ROCKET,INVITE_MEMBERS_CHANNEL_ROCKET,GET_MEMBER_CHANNEL_ROCKET,
    GET_FILE_SHARE_CHANNEL_ROCKET,GET_ALL_MEMBER_ROCKET,SEARCH_MEMBERS_ROCKET,
    FETCH_LOGOUT_ROCKET, FETCH_ALL_CHANNEL_ROCKET, FETCH_LIST_CHANNEL_JOIN, FETCH_NUMBER_UNREAD_MESSAGE_ROOM,
    FETCH_LIST_CHANNEL_WORKS,
} from '@services/types/chat';
import {
    call, put,
    takeLatest
} from 'redux-saga/effects';



function* actionGetListChatChannel(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListChatChannelApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListChatChannelSuccess(data.result));
            } else {
                yield put(getListChatChannelFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListChatChannelFailed(data.result));
        }
    } catch (error) {
        yield put(getListChatChannelFailed(error));
        yield put(fetchError(error));
    }
}
function* actionCreateChatChannel(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(createChatChannelApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(createChatChannelSuccess(data.result));
            } else {
                yield put(createChatChannelFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(createChatChannelFailed(data.result));
        }
    } catch (error) {
        yield put(createChatChannelFailed(error));
        yield put(fetchError(error));
    }
}
function* actionListChatMember(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListChatMemberApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getListChatMemberSuccess(data.result));
            } else {
                yield put(getListChatMemberFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getListChatMemberFailed(data.result));
        }
    } catch (error) {
        yield put(getListChatMemberFailed(error));
        yield put(fetchError(error));
    }
}
function* actionMessageReceive(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getMessageReceiveApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getMessageReceiveSuccess(data.result));
            } else {
                yield put(getMessageReceiveFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getMessageReceiveFailed(data.result));
        }
    } catch (error) {
        yield put(getMessageReceiveFailed(error));
        yield put(fetchError(error));
    }
}
function* actionMessageSend(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getMessageSendApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(messageSendSuccess(data.result));
            } else {
                yield put(messageSendFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(messageSendFailed(data.result));
        }
    } catch (error) {
        yield put(messageSendFailed(error));
        yield put(fetchError(error));
    }
}
//fetch list fileShared
function* actionGetFileShared(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getFileSharedApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getFileSharedSuccess(data.result));
            } else {
                yield put(getFileSharedFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getFileSharedFailed(data.result));
        }
    } catch (error) {
        yield put(getFileSharedFailed(error));
        yield put(fetchError(error));
    }
}

//fetch number unread mess in room
function* actionNumberUnread(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getNumberUnreadRoomApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(getNumberUnreadRoomSuccess(data.result));
            } else {
                yield put(getNumberUnreadRoomFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(getNumberUnreadRoomFailed(data.result));
        }
    } catch (error) {
        yield put(getNumberUnreadRoomFailed(error));
        yield put(fetchError(error));
    }
}

//fetch invite member
function* actionInviteMember(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(inviteMemberApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.result.RESULT === 'SUCCESS') {
                yield put(inviteMemberSuccess(data.result));
            } else {
                yield put(inviteMemberFailed(data.result));
                yield put(fetchError(data.result));
            }
        } else {
            yield put(inviteMemberFailed(data.result));
        }
    } catch (error) {
        yield put(inviteMemberFailed(error));
        yield put(fetchError(error));
    }
}

//rocket 
//list channel
function* actionGetListChannelRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListChannelRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.success) {
                yield put(getListChannelRocketSuccess(data));
            } else {
                yield put(getListChannelRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(getListChannelRocketFailed(data.success));
        }
    } catch (error) {
        yield put(getListChatChannelFailed(error));
        yield put(fetchError(error));
    }
}
//login rocket chat
function* actionLoginRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getLoginRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.status=='success') {
                yield put(fetchLoginRocketSuccess(data));
            } else {
                yield put(fetchLoginRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(fetchLoginRocketFailed(data.success));
        }
    } catch (error) {
        yield put(fetchLoginRocketFailed(error));
        yield put(fetchError(error));
    }
}
//
//create channel
function* actionCreateChannelRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(createChannelRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.success) {
                yield put(fetchCreateChannelRocketSuccess(data));
            } else {
                yield put(fetchCreateChannelRocketFailed(data));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(fetchCreateChannelRocketFailed(response?.response?.data));
        }
    } catch (error) {
        yield put(fetchCreateChannelRocketFailed(error));
        yield put(fetchError(error));
    }
}

//set Topic 
function* actionSetTopicChannelRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(setTopicChannelRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.success) {
                yield put(setTopicChannelRocketSuccess(data));
            } else {
                yield put(setTopicChannelRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(setTopicChannelRocketFailed(data.success));
        }
    } catch (error) {
        yield put(setTopicChannelRocketFailed(error));
        yield put(fetchError(error));
    }
}

//set description
function* actionSetDescriptionRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(setDescriptionChannelRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.status=='success') {
                yield put(setDescriptionRocketSuccess(data));
            } else {
                yield put(setDescriptionRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(setDescriptionRocketFailed(data.success));
        }
    } catch (error) {
        yield put(setDescriptionRocketFailed(error));
        yield put(fetchError(error));
    }
}
//invite member channel
function* actionInviteMemberChannelRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(inviteMembersChannelRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.success) {
                yield put(inviteMemberChannelSuccess(data));
            } else {
                yield put(inviteMemberChannelFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(inviteMemberChannelFailed(data.success));
        }
    } catch (error) {
        yield put(inviteMemberChannelFailed(error));
        yield put(fetchError(error));
    }
}
//list member channel
function* actionListMemberChannelRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getMembersChannelRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.success) {
                yield put(getListMemberChannelRocketSuccess(data));
            } else {
                yield put(getListMemberChannelRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(getListMemberChannelRocketFailed(data.success));
        }
    } catch (error) {
        yield put(getListMemberChannelRocketFailed(error));
        yield put(fetchError(error));
    }
}
//list file share channel
function* actionFileShareChannelRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getFileShareChannelRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.status=='success') {
                yield put(getFileShareChannelSuccess(data));
            } else {
                yield put(getFileShareChannelFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(getFileShareChannelFailed(data.success));
        }
    } catch (error) {
        yield put(getFileShareChannelFailed(error));
        yield put(fetchError(error));
    }
}
//all member rocket
function* actionAllMemberRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getAllMemberRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.success) {
                yield put(getAllMemberRocketSuccess(data));
            } else {
                yield put(getAllMemberRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(getAllMemberRocketFailed(data.success));
        }
    } catch (error) {
        yield put(getAllMemberRocketFailed(error));
        yield put(fetchError(error));
    }
}
//search member rocket 
function* actionSearchMemberRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(searchMemberRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.success) {
                yield put(searchMemberRocketSuccess(data));
            } else {
                yield put(searchMemberRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(searchMemberRocketFailed(data.success));
        }
    } catch (error) {
        yield put(searchMemberRocketFailed(error));
        yield put(fetchError(error));
    }
}
//logout rocket chat 
function* actionLogoutRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;
        const response = yield call(logoutRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data?.status=='success') {
                yield put(logoutRocketSuccess(data));
            } else {
                yield put(logoutRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(logoutRocketFailed(data.success));
        }
    } catch (error) {
        yield put(logoutRocketFailed(error));
        yield put(fetchError(error));
    }
}
//fetch all list channel 
function* actionAllChannelRocket(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListChannelJoinedRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.success) {
                yield put(fetchAllChannelRocketSuccess(data));
            } else {
                yield put(fetchAllChannelRocketFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(fetchAllChannelRocketFailed(data.success));
        }
    } catch (error) {
        yield put(fetchAllChannelRocketFailed(error));
        yield put(fetchError(error));
    }
}
//
//list channel join view all 
function* actionGetListChannelJoined(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(getListChannelJoinedRocketApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.success) {
                yield put(getListChannelJoinSuccess(data));
            } else {
                yield put(getListChannelJoinFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(getListChannelJoinFailed(data.success));
        }
    } catch (error) {
        yield put(getListChatChannelFailed(error));
        yield put(fetchError(error));
    }
}

//list channel work 
function* actionGetListChannelWork(action) {
    try {
        const { payload, history } = action;
        const { params } = payload;

        const response = yield call(listChannelWorkApi, params);
        const {status, data} = response;
        if (status === 200) {
            if (data && data.success) {
                yield put(getListChannelWorkSuccess(data));
            } else {
                yield put(getListChannelWorkFailed(data.success));
                yield put(fetchError(data.success));
            }
        } else {
            yield put(getListChannelWorkFailed(data.success));
        }
    } catch (error) {
        yield put(getListChannelWorkFailed(error));
        yield put(fetchError(error));
    }
}
//

export function* watchChat() {
    yield takeLatest(FETCH_GET_LIST_CHAT_CHANNEL, actionGetListChatChannel);
    yield takeLatest(FETCH_CREATE_CHAT_CHANNEL, actionCreateChatChannel);
    yield takeLatest(FETCH_LIST_CHAT_MEMBER, actionListChatMember);
    yield takeLatest(FETCH_MESSAGE_RECEIVE, actionMessageReceive);
    yield takeLatest(FETCH_MESSAGE_SEND, actionMessageSend);
    yield takeLatest(FETCH_FILE_CHANNEL, actionGetFileShared);
    yield takeLatest(FETCH_INVITE_MEMBER_CHANNEL, actionInviteMember);
    //rocket chat
    yield takeLatest(FETCH_LIST_CHANNEL_ROCKET, actionGetListChannelRocket);
    yield takeLatest(FETCH_LOGIN_ROCKET, actionLoginRocket);
    yield takeLatest(CREATE_CHANNEL_ROCKET, actionCreateChannelRocket);
    yield takeLatest(SET_TOPIC_CHANNEL_ROCKET, actionSetTopicChannelRocket);
    yield takeLatest(SET_DESCRIPTION_CHANNEL_ROCKET, actionSetDescriptionRocket);
    yield takeLatest(FETCH_LIST_CHANNEL_JOIN, actionGetListChannelJoined)
    yield takeLatest(FETCH_NUMBER_UNREAD_MESSAGE_ROOM, actionNumberUnread)
    //invite member
    yield takeLatest(INVITE_MEMBERS_CHANNEL_ROCKET, actionInviteMemberChannelRocket);
    yield takeLatest(GET_MEMBER_CHANNEL_ROCKET, actionListMemberChannelRocket);
    yield takeLatest(GET_FILE_SHARE_CHANNEL_ROCKET, actionFileShareChannelRocket);
    yield takeLatest(GET_ALL_MEMBER_ROCKET, actionAllMemberRocket);
    yield takeLatest(SEARCH_MEMBERS_ROCKET, actionSearchMemberRocket);
    yield takeLatest(FETCH_LOGOUT_ROCKET, actionLogoutRocket);
    yield takeLatest(FETCH_ALL_CHANNEL_ROCKET, actionAllChannelRocket);
    yield takeLatest(FETCH_LIST_CHANNEL_WORKS, actionGetListChannelWork);
    
}
