import React, { useRef, useState } from 'react';


import useStyles from './styles';
import { Box, Typography } from '@material-ui/core';
import CreateGroupChatHelpers from '@helpers/CommonDialog/CreateGroupChat';
import {Button} from '@material-ui/core';
import {images,icons} from '@assets';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {renderDayAgo} from '@commons/utils';
import {ProcessLoading} from '@helpers/index';

const GroupChatComponent = (props) => {
    const classes = useStyles();
    const {handleShowChat,user_id ,onClickSearchStaff,
        createGroupChat,listChannel
    }=props;
    const [openCreatGroupChat, setOpenCreatGroupChat] = React.useState(false);
    const dataGroupChat =useSelector(state=>state?.chat?.dataListChatChannel);
    const isWorkDetailContent = useSelector(state => state?.work?.status?.isWorkDetailContent);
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
            <CreateGroupChatHelpers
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
                    onClick={handleClickOpenCreatGroupChat}>
                    <Typography 
                        className={classes.titleButton} >
                            Tạo nhóm
                    </Typography>
                </Button>
            </Box>
            <Box className={classes.listAccount}>
                {!isWorkDetailContent&& !isGetWorkDetail &&
                    listChannel && listChannel.map(item=>(
                    <Box 
                        className={classes?.itemChat}
                        onClick={()=>handleShowChat(item)}>
                        <Box className={classes?.boxLeft}>
                            <img
                                className={classes.iconAccount} 
                                src={`data:image/jpeg;base64,${item?.avatar_url}`}/>
                            <Box className={classes?.boxNameChat}>
                                <Typography className={classes?.txtName}>
                                    {item?.channel_name}
                                </Typography>
                                <Typography
                                    className={classes?.txtLastMessage}
                                    style={{
                                        fontWeight:item?.is_read ? '400' : '700',
                                        color:item?.is_read ? colors?.cloudGray : colors?.black,}}>
                                    {item?.last_message || item?.last_mess_write_date  ? 
                                        `${item?.last_user_id == user_id ? 'Bạn' 
                                            : item?.last_user_name}: ${item?.last_message? item?.last_message  
                                            : 'Đã chia sẻ file'}`
                                        :
                                        'Đã tạo nhóm'
                                    }
                                </Typography>
                            </Box>
                        </Box>
                        <Typography className={classes?.txtDateSend}>
                            {renderDayAgo(item?.last_mess_write_date ?  item?.last_mess_write_date : item?.write_date)}
                        </Typography>
                    </Box>
                ))
                }
                {
                    !isWorkDetailContent && !isGetWorkDetail &&listChannel && listChannel.length==0 &&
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
                        isLoading={isWorkDetailContent || isGetWorkDetail}
                    />
                </Box>
            </Box>
        </React.Fragment>
    );
};

export default GroupChatComponent;