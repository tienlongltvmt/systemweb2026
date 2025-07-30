import React, { useEffect } from 'react';


import { isTop3TimeStamp, makeId, renderDayAgo } from '@commons/utils';
import { colors } from '@constants/colors';
import { Box, Button, Typography } from '@material-ui/core';
import { getAllMemberRocketApi, getListChannelRocketApi } from '@services/apis/chat';
import CreateGroupChatDialog from './CreateGroupChatDialog';
import useStyles from './styles';
import { getUserInfoAruze, setBubbleChatSession } from '@commons/storage';
import * as chatActions from '@actions/chat';
import * as searchActions from '@actions/search';
import { useDispatch } from 'react-redux';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
const API_CHAT_END_POINT = process.env.URL_CHAT_API;

const GroupChannelRocketComponent = (props) => {
    const { dataSource, setTypeDialog } = props;
    const classes = useStyles();
    const userInfoAzure = getUserInfoAruze();
    const user_id = userInfoAzure?.uid;
    const { id } = useParams();
    const dispatch = useDispatch();
    const {t} = useTranslation();
    const [openCreatGroupChat, setOpenCreatGroupChat] = React.useState(false);
    const dataGroupChat = useSelector(state => state?.chat?.dataListChatChannel);
    const isGetAllChannelRocket = useSelector(state => state?.chat?.status?.isGetAllChannelRocket);
    const isCreateChannelRocket = useSelector(state => state?.chat?.status?.isCreatedChannel);
    const listChannelsSelected = useSelector(
        (state) => state?.chat?.listChannelsSelected
    );
    useEffect(() => {
        const topic = `REQ_${id}_${dataSource?.name}`;
        dispatch(chatActions.getListChannelRocket({
            query: {
                'topic': { '$regex': topic }
            },
            count: 5,
            offset: 0
        }));
    }, [])

    useEffect(() => {
        if(isGetAllChannelRocket){
            const topic = `REQ_${id}_${dataSource?.name}`;
            dispatch(chatActions.getListChannelRocket({
                query: {
                    'topic': { '$regex': topic }
                },
                count: 5,
                offset: 0
            }));
        }
    }, [isGetAllChannelRocket])

    useEffect(() => {
        if (isCreateChannelRocket) {
            const topic = `REQ_${id}_${dataSource?.name}`;
            dispatch(chatActions.getListChannelRocket({
                query: {
                    'topic': { '$regex': topic }
                },
                count: 5,
                offset: 0
            }));
        }
    }, [isCreateChannelRocket])

    const handleSaveChannelSelected = (data) => {
        dispatch(chatActions?.updateChannelSelectedLocal(data))
        setBubbleChatSession(data);
    };

    const onClickSearchStaff = (key, value, type) => {
        //setTypeDialog(type)
        if (key == 'key_word') {
            dispatch(searchActions.searchStaff({
                limit: 100,
                page: 1,
                key_word: value,
            }));
        }
    };

    const handleShowChat = (channel) => {
        const listTmp = [...listChannelsSelected];
        const timeShow = new Date().getTime();
        const checkUnique = listTmp.findIndex(
            (item) => item?._id === channel?._id
        );
        if (checkUnique === -1) {
            return handleSaveChannelSelected([
                ...listTmp,
                { ...channel, isHidden: false, showAt: timeShow },
            ]);
        } else {
            if (
                !isTop3TimeStamp(
                    listTmp[checkUnique].showAt,
                    listTmp,
                    listTmp[checkUnique]?.isHidden
                )
            ) {
                listTmp[checkUnique].showAt = timeShow;
                listTmp[checkUnique].isHidden = false;
                return handleSaveChannelSelected(listTmp);
            }
        }
    };

    const handleListMemberByEmail = (list_user) => {
        //const {getAllMemberRocket}= chatActionCreators;
        // TODO: Replace other function getAllMemberRocket
        //     return getAllMemberRocket({
        return getAllMemberRocketApi({
            fields: {
                active: false,
                name: false,
                roles: false,
                avatarETag: false
            },
            query: {
                'emails.address': {
                    '$in': list_user
                }
            }
        });
    };

    const createChannelRocket = ({ name, list_user }) => {
        if (Array.isArray(dataGroupChat) && dataGroupChat?.length < 5
            && dataSource?.name && id) {
            const topic = `REQ_${id}_${dataSource?.name}`
            return handleListMemberByEmail(list_user).then((response) => {
                var members = [];
                response?.data?.users && response?.data?.users.forEach((user) => {
                    members.push(user.username)
                });
                const uniqueId = makeId(5);
                dispatch(chatActions.fetchCreateChannelRocket({
                    name: name + "_" + uniqueId,
                    members: members,
                    readOnly: false,
                    extraData: {
                        broadcast: false,
                        encrypted: false,
                        topic,
                        description: name,
                    }
                }))
            })
        }
    };

    const handleClickOpenCreatGroupChat = () => {
        setOpenCreatGroupChat(true);
        setTypeDialog('chat');
        onClickSearchStaff('key_word', '', "chat");
    };
    const handleClose = () => {
        setOpenCreatGroupChat(false);
        setTypeDialog('');
        onClickSearchStaff('key_word', '', "");
    };
    return (
        <React.Fragment>
            <CreateGroupChatDialog
                onCloseDialog={handleClose}
                visible={openCreatGroupChat}
                content='Tạo nhóm chat'
                onClickSearchStaff={onClickSearchStaff}
                createGroupChat={createChannelRocket}
            />
            <Box className={classes.groupChatHeader}>
                {dataGroupChat && dataGroupChat.length == 0 &&
                    <Box style={{
                        width: '80%', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                    }}>
                        <Typography style={{
                            fontSize: 14, fontWeight: 500,
                            color: '#222222'
                        }}>{t('khong_co_nhom_trao_doi')}</Typography>
                    </Box>
                }
                <Button
                    onClick={() => handleClickOpenCreatGroupChat()}>
                    <Typography
                        className={classes.titleButton} >
                            {t('tao_nhom')}
                    </Typography>
                </Button>
            </Box>
            <Box className={classes.listAccount}>
                {dataGroupChat && dataGroupChat.map(item => (
                    <Box
                        className={classes?.itemChat}
                        onClick={() => handleShowChat(item)}>
                        <Box className={classes?.boxLeft}>
                            <img
                                className={classes.iconAccount}
                                src={`${API_CHAT_END_POINT}/avatar/room/${item?._id}`} />
                            <Box className={classes?.boxNameChat}>
                                <Typography className={classes?.txtName}>
                                    {item?.description || item?.name}
                                </Typography>
                                <Typography
                                    className={classes?.txtLastMessage}
                                    style={{
                                        fontWeight: '400',
                                        color: colors?.cloudGray
                                    }}>
                                    {item?.lastMessage ?
                                        `${item?.lastMessage?.u?.name == user_id ? 'Bạn'
                                            : item?.lastMessage?.u?.name}: ${item?.lastMessage?.md ?
                                                item?.lastMessage?.msg
                                                : 'Đã chia sẻ file'}`
                                        :
                                        'Đã tạo nhóm'
                                    }
                                </Typography>
                            </Box>
                        </Box>
                        <Typography className={classes?.txtDateSend}>
                            {renderDayAgo(item?.lastMessage?.ts ? item?.lastMessage?.ts : item?.ts)}
                        </Typography>
                    </Box>
                ))
                }
            </Box>
        </React.Fragment>
    );
};

export default GroupChannelRocketComponent;