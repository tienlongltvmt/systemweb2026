import React, { useRef, useState } from 'react';


import useStyles from './styles';
import { Box, Typography } from '@material-ui/core';
import {Button} from '@material-ui/core';
import {images,icons} from '@assets';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {renderDayAgo} from '@commons/utils';
import {ProcessLoading} from '@helpers/index';
import CreateGroupChatDialog from './CreateGroupChatDialog';

const API_CHAT_END_POINT=process.env.URL_CHAT_API;

const GroupChannelRocketComponent = (props) => {
    const classes = useStyles();
    const {handleShowChat,user_id ,onClickSearchStaff,
        createGroupChat,searchMemberRocket
    }=props;
    const [openCreatGroupChat, setOpenCreatGroupChat] = React.useState(false);
    const dataGroupChat =useSelector(state=>state?.chat?.dataListChatChannel);
    const isGetListChatChannel =useSelector(state=>state?.chat?.status?.isGetListChatChannel);
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    
    const handleClickOpenCreatGroupChat = () => {
        setOpenCreatGroupChat(true);
    };
    const handleClose = () => {
        setOpenCreatGroupChat(false);
        onClickSearchStaff('key_word','');
    };
    return (
        <React.Fragment>
            <CreateGroupChatDialog
                onCloseDialog={handleClose}
                visible={openCreatGroupChat}
                content='Tạo nhóm chat'
                onClickSearchStaff={onClickSearchStaff}
                createGroupChat={createGroupChat}
            />
            <Box className={classes.groupChatHeader}>
                <Typography className={classes.titleBox}>
                        Nhóm trao đổi
                </Typography>
                <Button 
                    onClick={()=>handleClickOpenCreatGroupChat()}>
                    <Typography 
                        className={classes.titleButton} >
                            Tạo nhóm
                    </Typography>
                </Button>
            </Box>
            <Box className={classes.listAccount}>
                {!isGetWorkDetail&&
                    dataGroupChat && dataGroupChat.map(item=>(
                    <Box 
                        className={classes?.itemChat}
                        onClick={()=>handleShowChat(item)}>
                        <Box className={classes?.boxLeft}>
                            <img
                                className={classes.iconAccount} 
                                src={`${API_CHAT_END_POINT}/avatar/room/${item?._id}`}/>
                            <Box className={classes?.boxNameChat}>
                                <Typography className={classes?.txtName}>
                                    {item?.description || item?.name}
                                </Typography>
                                <Typography
                                    className={classes?.txtLastMessage}
                                    style={{
                                        fontWeight:'400',
                                        color: colors?.cloudGray}}>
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
                            {renderDayAgo(item?.lastMessage?.ts ?  item?.lastMessage?.ts : item?.ts)}
                        </Typography>
                    </Box>
                ))
                }
                {
                    !isGetWorkDetail && dataGroupChat && dataGroupChat.length==0 &&
                <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    paddingTop:20}}>
                    <Typography style={{
                        fontSize:12,fontWeight:'500',
                        color:colors?.skyGray
                    }}>Không có nhóm trao đổi</Typography>
                </Box>
                }
                <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    paddingTop:20}}>
                    <ProcessLoading
                        isLoading={isGetWorkDetail}
                    />
                </Box>
            </Box>
        </React.Fragment>
    );
};

export default GroupChannelRocketComponent;