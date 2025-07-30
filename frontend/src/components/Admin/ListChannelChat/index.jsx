import React, { useEffect, useRef, useState } from 'react';
import { getTokenRocket, getTokenAzure } from '@commons/storage';
import PageComponent from '@helpers/PageComponent';
import { Box, Button, Typography } from '@material-ui/core';
import moment from 'moment';
import useStyles from './styles';
import clsx from 'clsx';
import { useSelector, useDispatch, shallowEqual } from 'react-redux';
import { renderDayAgo, checkTypeFileSend } from '@commons/utils';
import { API_CHAT_END_POINT } from '@services/types/apiEndPoint';
import InputSearchComponent from './InputSearchComponent';
import { emojify } from "react-emojione";
import { LoadRocketChatIframe } from "@constants/shared";
import CreateGroupChatDialog from "./GroupChannelRocket/CreateGroupChatDialog";
import { getAllChannelRocket,getAllDirectRocket } from "./actions";
import { styled } from '@mui/material/styles';
// import ArrowForwardIosSharpIcon from '@mui/icons-material/ArrowForwardIosSharp';
// import ArrowBackIosNewIcon from '@material-ui/icons/ArrowBackIosNew';
import { ArrowBackIos} from "@material-ui/icons";

import MuiAccordion from '@mui/material/Accordion';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import {TYPE_DIALOG,EXPANDED_TAB} from "./contants";
import {getDirectName,getDataSortByNewestLastMessage} from "./helpers";
import { markChannelAsRead } from '@services/apis/chat';

import "./style.scss";

const BASE_URL_ROCKET = process.env.URL_CHAT_API;

const Accordion = styled((props) => (
    <MuiAccordion disableGutters elevation={0} square {...props} />
))(({ theme }) => ({
    border: `1px solid ${theme.palette.divider}`,
    '&:not(:last-child)': {
        borderBottom: 0,
    },
    '&:before': {
        display: 'none',
    },
}));

const AccordionSummary = styled((props) => (
    <MuiAccordionSummary
          expandIcon={<ArrowBackIos style={{ fontSize: '0.9rem' }} />}
        {...props}
    />
))(({ theme }) => ({
    backgroundColor:
        theme.palette.mode === 'dark'
            ? 'rgba(255, 255, 255, .05)'
            : 'rgba(0, 0, 0, .03)',
    flexDirection: 'row-reverse',
    '& .MuiAccordionSummary-expandIconWrapper.Mui-expanded': {
        transform: 'rotate(90deg)',
    },
    '& .MuiAccordionSummary-content': {
        marginLeft: theme.spacing(1),
    },
}));

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
    padding: theme.spacing(2),
    borderTop: '1px solid rgba(0, 0, 0, .125)',
}));

const ListChannelChatComponent = (props) => {

    const classes = useStyles();
    const [page, setPage] = React.useState(0);
    const [keySearch, setKeySearch] = React.useState('');
    const [isSearching, setIsSearching] = React.useState(false);
    const [urlIframe, setUrlIframe] = React.useState(null);
    const [isShowDialogCreateGroupChat, setIsShowDialogCreateGroupChat] = React.useState(false);
    const ROCKET_CHAT_INFO = JSON.parse(localStorage.getItem('ROCKET_TOKEN')) || '';

    const tokenRocket = getTokenRocket();

    const defaultFilter = {
        count: 15,
        offset: 0, // bat dau tu 0
        sort: {
            "_updatedAt": -1
        },
        query: {
            name: { "$regex": "" }
        },
    }
    const [filter, setFilter] = React.useState(defaultFilter);
    const [listAllChannelRocket, setListAllChannelRocket] = React.useState([]);
    const [dataDirects, setDataDirects] = React.useState([]);
    const typeRef = useRef(TYPE_DIALOG["GROUP_CHAT"]);
    const [expanded, setExpanded] = React.useState(EXPANDED_TAB["CHANNEL"]);
    const [currentRoom,setCurrentRoom] = useState()
    const [currentUserRoom,setCurrentUserRoom] = useState()
    const newMessages = useSelector(state => state?.socket?.dataListSocket.list);
    const handleChange = (panel) => (event, newExpanded) => {
        setExpanded(newExpanded ? panel : false);
    };

    const handleChangeFilter = (data) => {
        setFilter({
            ...filter,
            ...data
        })
    }

    useEffect(() => {
        getDataGroupChat(filter)
    }, [filter])

    useEffect(() => {
        getDataDirectChat();
    }, [])

    useEffect(() => {
        const channels = listAllChannelRocket;
        const directs = dataDirects;
        for(var i=0;i<newMessages.length;i++)
        {
            const date = new Date(newMessages[i].time);
            for(var j=0;j<channels.length;j++)
            {
                if(channels[j].name == newMessages[i].room )
                {
                     channels[j].lastMessage = {
                        _id:newMessages[i].id,
                        rid:newMessages[i].rid,
                        msg:newMessages[i].message,
                        ts:date.toISOString("YYYY-MM-DDTHH:mm:ss.SSSSZ"),
                        u:{
                           _id:newMessages[i].senderId,
                           username:newMessages[i].user,
                           name:newMessages[i].name
                        },
                        unread: true
                     };
                }
            }

            for(var j=0;j<directs.length;j++)
            {
                if(directs[j].lastMessage && directs[j]._id == newMessages[i].rid )
                {
                    directs[j].lastMessage = {
                        _id:newMessages[i].id,
                        rid:newMessages[i].rid,
                        msg:newMessages[i].message,
                        ts:date.toISOString("YYYY-MM-DDTHH:mm:ss.SSSSZ"),
                        u:{
                           _id:newMessages[i].senderId,
                           username:newMessages[i].user,
                           name:newMessages[i].name
                        },
                        unread: true
                     };
                }
            }
        }
        setListAllChannelRocket([...channels]);
        setDataDirects([...directs]);
    },[newMessages]);

    const getDataGroupChat = async (params) => {
        const result = await getAllChannelRocket(params);
        setListAllChannelRocket(result);
    }

    const getDataDirectChat = async (params ={}) => {
        const result = await getAllDirectRocket({...params,sort: {"_updatedAt":-1}});
        // sort by newest lastmessage
    //    const resultSortByLastMessage = getDataSortByNewestLastMessage(result);
        setDataDirects(result);
    }

    // useEffect(() => {
    //     if (dataGroupChat && Array.isArray(dataGroupChat) && dataGroupChat.length > 0) {
    //         setCurrentChannel(dataGroupChat[0]?.name)
    //     }
    // }, [])

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            handleChangeFilter({
                count: 15,
                query: {
                    name: { "$regex": keySearch }
                },
            })
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [keySearch])

    const convertTimeStampUTCToLocal = (time) => {
        const newM = moment(time, 'YYYY-MM-DDTHH:mm:ss.SSSSZ', true).local();
        return newM;
    };

    const getMessageTime = createdAt => {
        if (_.isEmpty(createdAt)) {
            return ''
        }
        const today = moment(new Date());
        const otherDay = convertTimeStampUTCToLocal(createdAt);
        if (today.isSame(otherDay, 'day')) {
            return renderDayAgo(otherDay);
        } else {
            return moment(otherDay).format('DD/MM/YYYY');
        }
    };

    const checkCurrentUser = (username) => {
        if (username === getTokenRocket()?.me?.username) {
            return 'Bạn';
        }
        return username;
    };

    const handleChangeChannel = (channel,roomId) => {
       const url_iframe =  `${BASE_URL_ROCKET}/group/${channel}`;
       
       LoadRocketChatIframe(tokenRocket);
       changeRoomWithoutReload('group',channel);
       setUrlIframe(url_iframe);
       //  markChannelAsRead({rid:roomId});
       setCurrentRoom(roomId)
       setCurrentUserRoom(null)
       const channels = listAllChannelRocket;
       const chnnel = channels.find(c=>c._id == roomId);
       if(chnnel && chnnel.lastMessage)
       {
            chnnel.lastMessage.unread = false;
            setListAllChannelRocket([...channels]);
       }
       setTimeout(() => {
        LoadRocketChatIframe(tokenRocket);
        changeRoomWithoutReload('group',channel);
       }, 1000);
    }

    const handleChangeDirect = (roomId) => {
        const url_iframe =  `${BASE_URL_ROCKET}/direct/${roomId}`;
        LoadRocketChatIframe(tokenRocket);
        changeRoomWithoutReload('direct',roomId);         
        setUrlIframe(url_iframe);
        // markChannelAsRead({rid:roomId});
        setCurrentRoom(null)
        setCurrentUserRoom(roomId)
        const directs = dataDirects;
        const direct = directs.find(c=>c._id == roomId);
        if(direct && direct.lastMessage)
        {
            direct.lastMessage.unread = false;
            setDataDirects([...directs]);
        }

        setTimeout(() => {
            LoadRocketChatIframe(tokenRocket);
            changeRoomWithoutReload('direct',roomId);
           }, 1000);
     }

     const changeRoomWithoutReload = (roomType,roomId) => {
        if (document.getElementById('chatworkchatbox')) {
            document.getElementById('chatworkchatbox').contentWindow.postMessage({
                externalCommand: 'go',
                path: `/${roomType}/${roomId}`
              }, '*');
            }
     }

    const onScroll = e => {
        if ((e.target.scrollTop) > (850 * page) && !isSearching) {
            setPage(page + 1);
        }
    };

    const searchChannel = (key_word) => {
        setKeySearch(key_word)
    };

    React.useEffect(() => {
        if (page !== 0 && !isSearching) {
            handleChangeFilter({
                count: (page + 1) * 15,
            });
        }
    }, [page]);

    const handleClickOpenCreatGroupChat = (type) => {
        typeRef.current =type;
        setIsShowDialogCreateGroupChat(true);
    }

    const handleClose = () => {
        setIsShowDialogCreateGroupChat(false);
    }

    const handleCallBackOnSubmit = (type,data) => {
        handleClose();
        if(type === TYPE_DIALOG["GROUP_CHAT"]){
            getDataGroupChat({
                ...filter, count: 15,
                query: {
                    name: { "$regex": "" }
                },
            });
            setExpanded(EXPANDED_TAB["CHANNEL"]);
            const {group:{name}} = data;
            handleChangeChannel(name);
        }else{
            getDataDirectChat();
            setExpanded(EXPANDED_TAB["DIRECT"]);
            const {room:{rid}} = data;
            handleChangeDirect(rid);
        }      
    }

    const optionEmojOne = {
        style: {
            width: 20,
            height: 20,
            margin: "6px 0"
        },
    };

    const titleGroupTab = () => {
        return <Box className='box-chat-group'>
            <Box className={clsx(classes.title,'title-tab')}>
                Nhóm trao đổi
            </Box>
            <Box className='box-create-group'>
                <Button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleClickOpenCreatGroupChat(TYPE_DIALOG["GROUP_CHAT"])
                    }}
                    className='btn-create-group'
                >
                    <Typography
                        className='typo-create-group' >
                        Tạo nhóm
                    </Typography>
                </Button>
            </Box>
        </Box>;
    }

    const renderListGroup = () => {
        return <>
            <Box className={classes?.boxSearch}>
                <InputSearchComponent
                    placeholder='Tìm kiếm'
                    handleSearch={searchChannel}
                />
            </Box>
            <Box className={clsx(classes.groups,'list-group-chat')} onScroll={onScroll}>
                {
                    !_.isEmpty(listAllChannelRocket) && (
                        listAllChannelRocket.map((dataGroup) => {
                            const isSelected =  String(dataGroup._id) === String(currentRoom) ? true : false
                        return(
                            <Box
                                className={clsx(classes.detailGroup, {
                                    [classes.detailGroupUnread]: (dataGroup?.lastMessage?.unread && dataGroup.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId),
                                    [classes.selectedBox]:isSelected

                                })}
                                onClick={() => handleChangeChannel(dataGroup.name || dataGroup._id, dataGroup._id)}
                            >
                                <Box
                                    className={classes.avatarBox}>
                                    <Box className={classes.avatar}>
                                        <img
                                            src={`${API_CHAT_END_POINT}/avatar/room/${dataGroup?._id}`} alt=""
                                        />
                                    </Box>
                                </Box>
                                <Box className={classes.itemInfo}>
                                    <Box
                                        className={classes.infoTop}
                                    >
                                        <Box
                                            className={clsx(classes.userName, {
                                                [classes.userNameUnread]: (dataGroup?.lastMessage?.unread && dataGroup.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId),
                                            })}
                                        >{dataGroup.description || dataGroup.fname || dataGroup._id}</Box>
                                        {
                                            <Box className={classes.boxUnRead}
                                                style={{ display: !(dataGroup?.lastMessage?.unread && dataGroup.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId) ? 'none' : 'flex' }}
                                            >
                                                <Typography className={classes?.unread}>{(dataGroup?.lastMessage?.unread && dataGroup.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId) ? `!` :  ''}</Typography>
                                            </Box>}
                                    </Box>

                                    <Box
                                        className={classes.infoBottom}
                                    >
                                        {dataGroup?.lastMessage && <>
                                            <Box
                                                className={clsx(classes.lassMessUser, {
                                                    [classes.lassMessUserUnread]: (dataGroup?.lastMessage?.unread && dataGroup.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId),
                                                })}
                                            >
                                                {/* k de Template literals thi k render emoji duoc  */}
                                                {`${checkCurrentUser(dataGroup?.lastMessage?.u?.username)}: `}
                                                {emojify(dataGroup?.lastMessage?.msg, optionEmojOne)}
                                            </Box>
                                            <span
                                                className={classes.lastMess}
                                            >{getMessageTime(dataGroup._updatedAt)}</span>
                                        </>}
                                    </Box>
                                </Box>
                            </Box>
                        )})
                    )
                }
            </Box>
        </>;
    }

    const directTab =()=>{
        return <Box className='box-chat-group'>
        <Box className={clsx(classes.title,'title-tab')}>
            Cá nhân
        </Box>
        <Box className='box-create-group'>
            <Button
                onClick={(e) =>{  
                     e.stopPropagation();
                     handleClickOpenCreatGroupChat(TYPE_DIALOG["DIRECT_CHAT"])
                    }}
                className='btn-create-group'
            >
                <Typography
                    className='typo-create-group' >
                    Chat với
                </Typography>
            </Button>
      
        </Box>

    </Box>;
    }

    const renderListDirect = () => {
        const owner = tokenRocket?.me?.username
        return <>
            <Box className={clsx(classes.groups,'list-direct-chat')} >
                {
                    !_.isEmpty(dataDirects) && (
                        dataDirects.map((item) => {
                            const isSelected =  String(item._id) === String(currentUserRoom) ? true : false
                            return(
                                <Box
                                    className={clsx(classes.detailGroup, {
                                        [classes.detailGroupUnread]: (item?.lastMessage?.unread && item.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId),
                                        [classes.selectedBox]:isSelected
                                    })}
                                    onClick={() => handleChangeDirect(item._id)}
                                >
                                    <Box
                                        className={classes.avatarBox}>
                                        <Box className={classes.avatar}>
                                            <img
                                                src={`${API_CHAT_END_POINT}/avatar/room/${item?._id}`} alt=""
                                            />
                                        </Box>
                                    </Box>
                                    <Box className={classes.itemInfo}>
                                        <Box
                                            className={classes.infoTop}
                                        >
                                            <Box
                                                className={clsx(classes.userName, {
                                                    [classes.userNameUnread]: (item?.lastMessage?.unread && item.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId),
                                                })}
                                            >{getDirectName(item.usernames,owner)}</Box>
                                            {
                                                <Box className={classes.boxUnRead}
                                                    style={{ display: !(item?.lastMessage?.unread && item.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId) ? 'none' : 'flex' }}
                                                >
                                                    <Typography className={classes?.unread}>{(item?.lastMessage?.unread && item.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId) ? `!` : ''}</Typography>
                                                </Box>}
                                        </Box>
    
                                        <Box
                                            className={classes.infoBottom}
                                        >
                                            {item?.lastMessage && <>
                                                <Box
                                                    className={clsx(classes.lassMessUser, {
                                                        [classes.lassMessUserUnread]: (item?.lastMessage?.unread && item.lastMessage?.u?._id != ROCKET_CHAT_INFO.userId),
                                                    })}
                                                >
                                                    {/* k de Template literals thi k render emoji duoc  */}
                                                    {`${checkCurrentUser(item?.lastMessage?.u?.username)}: `}
                                                    {emojify(item?.lastMessage?.msg, optionEmojOne)}
                                                </Box>
                                                <span
                                                    className={classes.lastMess}
                                                >{getMessageTime(item._updatedAt)}</span>
                                            </>}
                                        </Box>
                                    </Box>
                                </Box>
                            )
                        })
                    )
                }
            </Box>
        </>;
    }


    return (
        <PageComponent
            showAll
            isHiddenFlowY
        >
            <Box className={clsx(classes.container, "container-channel-chat")}>
                {/* <Box className={classes.titleProject}>
                    Danh sách nhóm trao đổi
                </Box> */}
                <Box className={classes.blockChat}>
                    <Box className={classes.boxLeft}>
                        <Accordion expanded={expanded === EXPANDED_TAB["CHANNEL"]} onChange={handleChange(EXPANDED_TAB["CHANNEL"])}>
                            <AccordionSummary aria-controls="panel1d-content" id="panel1d-header">
                                {titleGroupTab()}
                            </AccordionSummary>
                            <AccordionDetails>
                                {renderListGroup()}
                            </AccordionDetails>
                        </Accordion>
                        <Accordion expanded={expanded === EXPANDED_TAB["DIRECT"]} onChange={handleChange(EXPANDED_TAB["DIRECT"])}>
                            <AccordionSummary aria-controls="panel2d-content" id="panel2d-header">
                               {directTab()}
                            </AccordionSummary>
                            <AccordionDetails>
                               {renderListDirect()}
                            </AccordionDetails>
                        </Accordion>


                    </Box>
                    <Box className={classes.boxRight}>
                        {
                            <Box className={classes.chatRoom}>
                                <iframe
                                    allow="*"
                                    className="rc-iframe"
                                    id="chatworkchatbox"
                                    // key={currentChannel}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        overFlowX: 'scroll',
                                        opacity: urlIframe ? 1 : 0
                                    }}
                                    src={`${BASE_URL_ROCKET}/home?layout=embedded`}
                                    // title={currentChannel}
                                ></iframe>
                            </Box>
                        }
                    </Box>
                </Box>
                {isShowDialogCreateGroupChat &&
                <CreateGroupChatDialog
                    onCloseDialog={handleClose}
                    visible={isShowDialogCreateGroupChat}
                    content={typeRef.current === TYPE_DIALOG["GROUP_CHAT"] ? 'Tạo nhóm chat' : "Chat trực tiếp với"}
                    callBackOnSubmit={handleCallBackOnSubmit}
                    type={typeRef.current}
                    dataDirects={dataDirects}
                />}
            </Box>

        </PageComponent>

    );

};

export default ListChannelChatComponent;