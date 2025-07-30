import * as socketTypes from '@types/socket';
import { toastNewMessage } from '@commons/utils';
import moment from 'moment';

const initialState = {
    dataListSocket: {
        list: [],
        count: 0,
    },
    dataNewMess: {},
    dataRoomList: [],
};


const reducer = (state = initialState, action) => {
    switch (action.type) {
    case socketTypes.FETCH_ROOM_LIST_SOCKET: {
        const { payload } = action;
        const { params } = payload;
            if (params && Array.isArray(params) && params.length > 0) {
                const result = params.filter(item => item?.t == 'p')
                .sort(function(before,after){return before?._updatedAt - after?._updatedAt})
            return {
                ...state,
                dataRoomList: [...result],
            };
        }
        return state; 
    }
    case socketTypes.SET_NUMBER_NOTI_SOCKET: {
        const { payload } = action;
        const { params } = payload;
        return {
            ...state,
            dataListSocket: {
                ...state.dataListSocket,
                count: params,
            },
        };
    }
    case socketTypes.SET_NOTI_NEW_MESSAGE: {
        const { payload } = action;
        const { params } = payload;
        return {
            ...state,
            dataNewMess: params
        };
    }
    case socketTypes.SET_UNREAD_NOTI_SOCKET: {
        const { payload } = action;
        const { params } = payload;
        if (state.dataListSocket.list && Array.isArray(state.dataListSocket.list)) {
            const dataList = state.dataListSocket.list.map(item => {
                item.id === params ?
                    item.isReadStatus = false : null;
                return item;
            });
            return {
                ...state,
                dataListSocket: {
                    ...state.dataListSocket,
                    list: dataList,
                },
            };  
        }
        return {
            ...state,
            dataListSocket: {
                ...state.dataListSocket,
                list: [],
            },
        };
    }
    case socketTypes.FETCH_LIST_MESSAGE_SOCKET: {
        const { payload } = action;
        const { params } = payload;
        let newMess;
        const dataMessange = state.dataListSocket.list;
        let countPush = state.dataListSocket.count;
        try {
            if (dataMessange.findIndex((item) => item.time === params.time) === -1 && params.user) {
                const index = dataMessange.findIndex((item) => item.rid === params.rid);
                const time = params.time;
                newMess = params;
                // if (Date.parse(moment(Date.now())) - time < 8000)
                //     params.isUserOther && params.isToast ? toastNewMessage(params, time) : null;
                if (index === -1) {
                    dataMessange.unshift(params);
                    if (params.isUserOther) {
                        countPush++;
                    }
                } else {
                    dataMessange[index] = params;
                }

            }
        } catch (err) {
            // console.log(err)
            }
        return {
            ...state,
            dataListSocket: {
                list: [...dataMessange],
                count: countPush,
            },
            dataNewMess: newMess
        };
    }

    default:
        return state;
    }
};

export default reducer;
