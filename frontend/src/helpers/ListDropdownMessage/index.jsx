import React, { useState, useEffect } from "react";
import {
  Popover,
  ListItem,
  List,
  IconButton,
  Typography,
  Box,
  Grid,
  Tooltip,
} from "@material-ui/core";
import { emojify } from 'react-emojione';

import { setNumberListSocket, setUnreadNoti } from "@actions/socket"
import TimeMessage from './TimeMessage'
import useStyles from "./styles";
import MessageHeader from "@assets/icon/messageHeader.svg";
import { Badge } from "@material-ui/core";
import { convertNumberToDate, sliceString, checkTypeFileSend, replyMessage,isTop3TimeStamp,toastNewMessageFromNotify } from "@commons/utils";
import moment from "moment";
import * as chatActions from '@actions/chat';
import { getTokenRocket, setBubbleChatSession, removeBubbleSession } from '@commons/storage';

import { connect, useSelector, useDispatch } from 'react-redux';
import { withRouter } from 'react-router';
import {
  bindActionCreators, compose,
} from 'redux';
import InputSearchComponent from './InputSearchComponent';
import clsx from 'clsx';
import { colors } from '@constants/colors';
import { Link,useLocation } from "react-router-dom";
import { CodeSharp } from "@material-ui/icons";
import {isEmpty} from "lodash";

import {PATH_ROUTE} from '@constants/pathRoute';
import iconMenu from "@assets/iconMenu";

const API_CHAT_END_POINT = process.env.URL_CHAT_API;

function ListDropDownMessage(props) {
  const dispatch = useDispatch()
  const dataNewMess = useSelector((state) => state.socket.dataNewMess);
  const dataListRoom = useSelector((state) => state.socket.dataRoomList);
  const { listMessage, chatActionCreators, numberMessage,payloadMessage } = props;
  const [numberBadge, setnumberBadge] = useState(0);
  const [time, setTime] = useState(null)
  const rocketUserInfo = getTokenRocket()
  const location = useLocation();

  React.useEffect(() => {
    setnumberBadge(numberMessage);
  }, [listMessage]);

  const classes = useStyles();
  const listChannelsSelected = useSelector(state => state?.chat?.listChannelsSelected);
  const isMaximizeWidget = useSelector(state => state?.chat?.isMaximizeWidget);
  const listAllChannelRocket = useSelector(state => state?.chat?.listAllChannelRocket);
  const countAllChannelRocket = useSelector(state => state?.chat?.countAllChannelRocket);
  const listTmp = [...listChannelsSelected]
  const [listChannel, setListChannel] = useState([])

  function sortForUnread(data = []) {
    const dataUnread = [];
    const dataRead = []
    const tmpData = data
    data.forEach(group => {
      if (group.unreadNumber) {
        dataUnread.push(group);
      } else {
        dataRead.push(group)
      }
    })
    tmpData.sort((after, before) => Date.parse(before?.lastMessage?._updatedAt) - Date.parse(after?.lastMessage?._updatedAt))
   
    // dataUnread.sort((after, before) => Date.parse(before?.lastMessage?._updatedAt) - Date.parse(after?.lastMessage?._updatedAt))
    // dataRead.sort((after, before) => Date.parse(before?.lastMessage?._updatedAt) - Date.parse(after?.lastMessage?._updatedAt))
    return [...tmpData]
  }
  useEffect(() => {
    if (dataListRoom && Array.isArray(dataListRoom) && dataListRoom.length>0) {
       const { updateListChannelRocketLocal } = chatActionCreators
      let data = listAllChannelRocket?.map(group => {
      const index = dataListRoom?.findIndex(item => item.rid === group._id)
      if (index !== -1) {
        group.unreadNumber = dataListRoom[index].unread;
        if (group?.lastMessage) {
          const file = group.lastMessage?.file;
          const attachments = group.lastMessage?.attachments
          let message = group.lastMessage?.msg;
          if (file) {
            message = checkTypeFileSend(file.type, file.name);
          }
          if(attachments){
            const userReceive = group?.lastMessage?.attachments[0]?.author_name
            group?.lastMessage?.attachments[0]?.type !== "file" ?message = replyMessage(userReceive): null;
          }
          group.lastMessage = {
            ...group.lastMessage,
            msg: message,
          }
        }
      }
      return group;
    });
    data = sortForUnread(data)
    updateListChannelRocketLocal(data)
    }
  }, [dataListRoom])

  useEffect(() => {
    if (dataNewMess) {
      let listChannelTmp = [...listAllChannelRocket]
      const indexGroup = listChannelTmp.findIndex(item => item?._id == dataNewMess?.rid)
      if (indexGroup !== -1) {
        const { updateListChannelRocketLocal } = chatActionCreators
        listChannelTmp[indexGroup].lastMessage = {
          ...listChannelTmp[indexGroup]?.lastMessage,
          msg: dataNewMess?.message,
          _updatedAt: new Date(dataNewMess?.time).toISOString(),
          unread: rocketUserInfo?.me?.username== dataNewMess?.user ? false : dataNewMess?.isReadStatus,
          u: {
            _id: dataNewMess?.user,
            username: checkCurrentUser(dataNewMess?.user),
          }
        }
        listChannelTmp[indexGroup]._updatedAt = new Date(dataNewMess?.time).toISOString()
        listChannelTmp[indexGroup].unreadNumber = dataNewMess?.isReadStatus && rocketUserInfo?.me?.username !== dataNewMess?.user
          ? listChannelTmp[indexGroup].unreadNumber + 1 : 0
        listChannelTmp = sortForUnread(listChannelTmp)
        updateListChannelRocketLocal(listChannelTmp)
      } else {
        fetchListAllChannelRocket()
      }
    }
  }, [dataNewMess])

  const [anchorEl, setAnchorEl] = useState(null);
  const [isRead, setIsRead] = useState(null);
  const open = Boolean(anchorEl);
  const id = open ? "simple-popover" : undefined;
  const [paginationChannel, setPaginationChannel] = useState({
    count: 15,
    offset: 0,
    sort: {
      _updatedAt: -1
    },
    keyWord: ''
  })

  useEffect(() => {
    moment.updateLocale('en', {
      relativeTime: {
        future: "%s",
        past: "%s",
        s: 'now',
        ss: '%ds',
        m: "1p",
        mm: "%dp",
        h: "1h",
        hh: `%dh`,
        d: "1 ngày",
        dd: "%d ngày",
        w: "tuần",
        ww: "%d tuần",
        M: "1 tháng",
        MM: "%d tháng",
        y: "1 năm",
        yy: "%d năm"
      }
    });
  }, [])

  React.useEffect(()=>{
    if (payloadMessage && !isEmpty(payloadMessage) && !payloadMessage.data) {
        setnumberBadge(numberBadge+1);
        fetchListAllChannelRocket();
        if(location.pathname !== PATH_ROUTE.rocketChat){
          toastNewMessageFromNotify(payloadMessage.notification)
        }
    }
            
},[payloadMessage]);


  useEffect(() => {
    const timeOutId = setTimeout(() => {
      fetchListAllChannelRocket()
    }, 1000);
    return () => clearTimeout(timeOutId);
  }, [paginationChannel]
  )

  const searchChannel = (key_word) => {
    setPaginationChannel({
      ...paginationChannel,
      keyWord: key_word
    })
  };

  function checkCurrentUser(username) {
    if (username === getTokenRocket()?.me?.username) {
      return 'Bạn'
    }
    return username
  }

  const handleClick = (event) => {
    setnumberBadge(0);
    dispatch(setNumberListSocket(0))
    setAnchorEl(event.currentTarget);
  };
  const handleChangUnread = (id, status) => {
    dispatch(setUnreadNoti(id))
    setIsRead(status)
  }
  const handleClose = () => {
    setAnchorEl(null);
  };


  const fetchListAllChannelRocket = () => {
    const { fetchAllChannelRocket } = chatActionCreators;
    fetchAllChannelRocket({
      query: {
        "name": { "$regex": paginationChannel?.keyWord }
      },
      count: paginationChannel?.count,
      offset: paginationChannel?.offset,
      sort: paginationChannel?.sort,
    })
  }

  const handleSaveChannelSelected = (data) => {
    const { updateChannelSelectedLocal } = chatActionCreators;
    updateChannelSelectedLocal(data)
    setBubbleChatSession(data)
  }

  const handleShowRocketChat = (channel) => {
    handleChangUnread(channel.id, channel.isReadStatus)
    handleClose()
    const timeShow = new Date().getTime()
    const checkUnique = listTmp.findIndex(item => item?._id === channel?.rid);
    const channelMaximize = listTmp.findIndex(item => item?.isMaximize);
    if (channelMaximize !== -1) {
      const { updateSizeWidgetLocal } = chatActionCreators
      listTmp[channelMaximize].isMaximize = false
      updateSizeWidgetLocal(false)
    }
    if (checkUnique === -1) {
      return handleSaveChannelSelected([...listTmp, {
        ...channel,
        _id: channel?.rid,
        name: channel?.room,
        isHidden: false, showAt: timeShow,
        isMaximize: false
      }]);
    } else {
      if (!isTop3TimeStamp(listTmp[checkUnique].showAt, listTmp, listTmp[checkUnique]?.isHidden)) {
        listTmp[checkUnique].showAt = timeShow
        listTmp[checkUnique].isHidden = false
        return handleSaveChannelSelected(listTmp)
      }
    }
    setAnchorEl(null);
  };

  const handleLastMessage = (updateAt, userCreated, lastMessage, unreadNumber) => {
    const isOwnChannel = rocketUserInfo?.userId == userCreated?._id
    const isOwnMessage = rocketUserInfo?.userId == lastMessage?.u?._id
    if (lastMessage) {
      const file = lastMessage?.file;
      let message = lastMessage?.msg;
      if (file) {
        message = checkTypeFileSend(file.type, file.name);
      }
      return {
        idMessage: lastMessage?._id,
        timeSend: lastMessage?._updatedAt,
        message: message,
        idUserSend: lastMessage?.u?._id,
        nameUserSend: checkCurrentUser(lastMessage?.u?.username),
        isRead: unreadNumber !== 0 ? true : false,
      }
    }
    return {
      idMessage: lastMessage?._id,
      timeSend: updateAt,
      message: "Đã tạo nhóm trao đổi",
      idUserSend: userCreated?._id,
      nameUserSend: isOwnChannel ? 'Bạn' : userCreated?.name,
      isRead: true,
    }
  }

  const handleScroll = (event) => {
    let element = event.target;
    const bottom = element.scrollHeight - (element.scrollTop * 1.2) < element.clientHeight;
    if (bottom && paginationChannel?.count < countAllChannelRocket) {
      setPaginationChannel({
        ...paginationChannel,
        count: paginationChannel?.count + 15
      })
    }
  };
  return (
    <div >
      <Tooltip title={'Nhóm trao đổi'}>
        <IconButton
          edge="end"
          aria-label="account of current user"
          aria-haspopup="true"
          className={clsx(classes.iconNotificationStyles,{[classes.iconChecked]:anchorEl})}
          onClick={handleClick}
        >
          <Badge color="error" badgeContent={numberBadge}>
            <img src={iconMenu.ICON_MESSAGE} width={20} height={20} />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "center",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "center",
        }}
        classes={{ paper: classes?.containerPopover }}
      >
        <Box className={classes?.boxHeader}>
          <Typography className={classes.titleGroup}>
            Danh sách nhóm trao đổi
          </Typography>
          <Box className={classes?.boxSearch}>
            <InputSearchComponent
              placeholder='Tìm kiếm'
              handleSearch={searchChannel}
            />
          </Box>
        </Box>
        <Box className={classes?.boxScroll}
          onScroll={handleScroll}
        >
          <List className={classes.root}>
            {listAllChannelRocket?.length === 0 &&
              <Box className={classes.noMessage}>
                <Typography className={classes?.txtNoMessage}>Không tìm thấy nhóm trao đổi</Typography>
              </Box>
            }
            {
              listAllChannelRocket && listAllChannelRocket.length > 0 &&
              listAllChannelRocket.map((value, index) => {
                return <ItemChat
                  rid={value?._id}
                  room={value?.name}
                  description={value?.description}
                  lastMessage={handleLastMessage(value?._updatedAt, value?.u, value?.lastMessage)}
                  handleShowRocketChat={handleShowRocketChat}
                  unread={value?.unreadNumber}
                />
              }
              )
            }
          </List>
        </Box>
        <div className={classes?.divShowAll}>
          <Link to={PATH_ROUTE.rocketChat} className={classes?.txtShowAll}>
            Xem tất cả
          </Link>
        </div>
      </Popover>
    </div>
  );
}

const mapStateToProps = (state) => ({

});

const mapDispatchToProps = (dispatch) => ({
  chatActionCreators: bindActionCreators(chatActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default React.memo(
  compose(
    withRouter,
    withConnect,
  )(ListDropDownMessage)
)

const ItemChat = (props) => {
  const { rid, room, lastMessage, handleShowRocketChat, unread, description } = props
  const classes = useStyles();
  const optionEmojOne = {
    style: {
      width: 20,
      height: 20,
      margin: "3px 0"
    },
  };
  return (
    <ListItem
      key={rid}
      role={undefined}
      dense
      button
      onClick={() => handleShowRocketChat({ rid, room })}
      className={clsx(classes.listItem, {
        [classes.listItemUnread]: Boolean(unread),
      })}>
      <Grid
        container
        className={classes.messItem}
        alignItems="center"
      >
        <Grid item xs={2}>
          <img
            className={classes?.avatarChannel}
            src={`${API_CHAT_END_POINT}/avatar/room/${rid}`}
          />
        </Grid>
        <Grid
          container
          item
          xs={10}
          justifyContent="space-between"
          alignItems="center"
        >
          <Box
            className={classes.boxTitle}
            display="flex"
            flexDirection="column"
          >
            <Box
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <Box
                className={clsx(classes.txtChannelName, {
                  [classes.txtChannelNameUnread]: Boolean(unread),
                })}>
                {description || room}
              </Box>
              <Box className={classes.txtTimSend}>
                <TimeMessage time={lastMessage?.timeSend} />
              </Box>
            </Box>
            {!_.isUndefined(lastMessage?.nameUserSend) && <Typography
              className={clsx(classes.txtMessageChannel, {
                [classes.txtMessageChannelUnread]: Boolean(unread),
              })}>
              {lastMessage?.nameUserSend}: {emojify(lastMessage?.message, optionEmojOne)}
            </Typography>}

          </Box>
        </Grid>
      </Grid>
    </ListItem>
  )
}