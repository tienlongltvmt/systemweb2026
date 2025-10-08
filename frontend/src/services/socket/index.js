import _ from "lodash";
import * as storage from "@commons/storage";
import * as socketAction from "@actions/socket";
import { getTokenRocket } from "@commons/storage";
import { sliceString, checkTypeFileSend, replyMessage } from '@commons/utils';
import { useEffect } from "react";

/* Variable */
const URL_ROCKET_CHAT = process.env.URL_SOCKET_CHAT;
const ENABLE_WEBSOCKET = process.env.ENABLE_WEBSOCKET === 'true';
const ROCKET_CHAT_INFO = JSON.parse(localStorage.getItem('ROCKET_TOKEN')) || '';
let messagesCount = 1;
let rocketChatSocket = null;

if (ENABLE_WEBSOCKET) {
    rocketChatSocket = new WebSocket(URL_ROCKET_CHAT);
}

function isOpen(ws) {
  return ws.readyState === ws.OPEN;
}

export const initRocketChat = (startListeningFunction) => {
    if (!ENABLE_WEBSOCKET) {
        return;
    }

  connectRocketChat();
  loginRocketChat();
  getSubcribe();
  streamRoomMessage();
  rocketChatSocket.onclose = function () {
    setTimeout(() => {
      if(!isOpen(rocketChatSocket))
      {
        try{
          rocketChatSocket = new WebSocket(URL_ROCKET_CHAT);
        }catch(e){
          console.log("websocket connecting exception:" + JSON.stringify(e));
        }
      }
      initRocketChat();
      _.isFunction(startListeningFunction)? startListeningFunction(): null;
     }, 1000);
  };

  rocketChatSocket.onerror = function (err) {
    console.log("websocket connecting on error:" + JSON.stringify(err));
    rocketChatSocket.close();
  };
}

/* Connect tới server */
function connectRocketChat() {
    if (!ENABLE_WEBSOCKET) return;
  const connectRequest = {
    msg: "connect",
    version: "1",
    support: ["1", "pre2", "pre1"],
  };
  setTimeout(() => {
    if (!isOpen(rocketChatSocket)) return;
    rocketChatSocket.send(JSON.stringify(connectRequest));
  }, 2000);
}
/* Đăng nhập tài khoản  */
function loginRocketChat() {
    if (!ENABLE_WEBSOCKET) return;
  /* Đăng nhập bằng token rocket.chat user */
  const loginByToken = {
    msg: "method",
    method: "login",
    id: String(messagesCount++),
    params: [{ resume: ROCKET_CHAT_INFO?.authToken }],
  };
  setTimeout(() => {
    if (!isOpen(rocketChatSocket)) return;
    rocketChatSocket.send(JSON.stringify(loginByToken));
  }, 2000);
}

/* Danh sách các room của người dùng */
function getSubcribe() {
    if (!ENABLE_WEBSOCKET) return;
  let params = {
    msg: "method",
    method: "subscriptions/get",
    id: String(messagesCount++),
    // "params": [ { "$date": 1480377601 } ]
  };

  setTimeout(() => {
    if (!isOpen(rocketChatSocket)) return;
    rocketChatSocket.send(JSON.stringify(params));
  }, 3000);
}

/* Đăng ký nhận tất cả tin nhắn mới */
function streamRoomMessage() {
    if (!ENABLE_WEBSOCKET) return;
  let subcribeRoomMess = {
    msg: "sub",
    name: "stream-room-messages",
    id: String(messagesCount++),
    params: [
      "__my_messages__",
      {
        useCollection: false,
      },
    ],
  };
  setTimeout(() => {
    if (!isOpen(rocketChatSocket)) return;
    rocketChatSocket.send(JSON.stringify(subcribeRoomMess));
  }, 3000);
}

/* Lắng nghe khi có tin nhắn mới */
export function listenMessageRocketChat(dispatch, checkChatWork, lastMessages) {
    if (!ENABLE_WEBSOCKET) return;
  rocketChatSocket.onmessage = function (e) {
    let response = JSON.parse(e.data);
    // console.log(response);
    /* Trả về pong khi ping được gửi đến nếu không server sẽ dừng */
    if (response.msg === "ping") {
      rocketChatSocket.send(JSON.stringify({ msg: "pong" }));
    }
    let listRoom = [];
    if (response.msg === "result" && response?.result) {
      if (_.isArray(response.result)) {
        listRoom = response.result.filter(item => item?.t == 'p')
      }
      ROCKET_CHAT_INFO && _.isFunction(dispatch)
        ? dispatch(socketAction.getListRoomSocket(listRoom))
        : null;
    }
    if (
      response.msg === "changed" &&
      response.collection === "stream-room-messages"
    ) {
      if(lastMessages && lastMessages.length>0 && lastMessages[0].time >= response.fields.args[0].ts.$date)
        return;
      const idMess = response.fields.args[0]._id;
      const file = response.fields.args[0].file;
      const reply = response.fields.args[0].attachments
      let messengeSend = response.fields.args[0].msg;
      const dateSend = response.fields.args[0].ts.$date;
      const userSend = response.fields.args[0].u.username;
      const senderId = response.fields.args[0].u._id;
      const senderName = response.fields.args[0].u.name;
      const roomID = response.fields.args[0].rid;
      const unread = response.fields.args[0].unread;
      const linkRoom = `${process.env.URL_CHAT_API}/avatar/room/${roomID}`;
      const room = response.fields.args[1].roomName;
      const isUserOther =
        response.fields.args[0].u._id !== ROCKET_CHAT_INFO.userId;
      // const _updateAt = response.fields.args[0]._updatedAt
      if (file) {
        messengeSend = checkTypeFileSend(file.type, file.name);
      }
      if (reply) {
        const userReceive = reply[0].author_name
        reply[0]?.type !== "file" ? messengeSend = replyMessage(userReceive) : null;
      }

      const newMessage = {
        id: idMess,
        avatar: linkRoom,
        rid: roomID,
        room: room,
        user: userSend,
        message: messengeSend,
        isReadStatus: unread,
        time: dateSend,
        isUserOther: isUserOther,
        isToast: !checkChatWork,
        senderId: senderId,
        senderName: senderName,
      };
      _.isFunction(dispatch)?console.log('dispatch true'):console.log('dispatch false');
      ROCKET_CHAT_INFO && _.isFunction(dispatch)
        ? dispatch(socketAction.getListSocket(newMessage))
        : null;
      return newMessage;
    }
  };
}

//get list room
// export const getListRoom
