import React, { useEffect, useMemo } from 'react';
import useStyles from './styles';
import ListBubbleChat from './ChatBubble';
import ChatBox from './ChatBox';
import { isTop3TimeStamp } from '@commons/utils';
import * as chatActions from '@actions/chat';
import { connect, useSelector, useDispatch } from 'react-redux';
import { withRouter } from 'react-router';
import { bindActionCreators, compose } from 'redux';
import { getBubbleChatSession, setBubbleChatSession, removeBubbleSession } from '@commons/storage';
import { Box, Typography } from '@material-ui/core';
import ListBoxChatHidden from './ListBoxChatHidden/ListBoxChatHidden';

const ChatBoxComponent = (props) => {
    const { chatActionCreators } = props;
    const classes = useStyles();
    const listChannelsSelected = useSelector((state) => state?.chat?.listChannelsSelected);
    const isMaximizeWidget = useSelector((state) => state?.chat?.isMaximizeWidget);

    useEffect(() => {
        const dataSession = getBubbleChatSession();
        if (dataSession && Array.isArray(dataSession) && dataSession.length > 0) {
            const isMaximizeWidgetTmp = dataSession.findIndex((item) => item?.isMaximize);
            if (isMaximizeWidgetTmp !== -1) {
                const { updateSizeWidgetLocal } = chatActionCreators;
                updateSizeWidgetLocal(true);
            }
            handleSaveChannelSelected(dataSession);
        }
    }, []);

    const handleCloseRocketChat = (channelID) => {
        const listTmp = [...listChannelsSelected];
        const itemTmp = listTmp.findIndex((item) => item?._id == channelID);
        if (itemTmp !== -1) {
            const { updateSizeWidgetLocal } = chatActionCreators;
            listTmp[itemTmp].isHidden = true;
            listTmp[itemTmp].isMaximize = false;
            listTmp[itemTmp].isClose = true;
            updateSizeWidgetLocal(false);
        }
        return handleSaveChannelSelected(listTmp);
    };

    const handleHiddenBubble = (channelID) => {
        const listTmp = [...listChannelsSelected];
        const itemTmp = listTmp.findIndex((item) => item?._id == channelID);
        if (itemTmp !== -1) {
            const { updateSizeWidgetLocal } = chatActionCreators;
            listTmp[itemTmp].isHidden = true;
            listTmp[itemTmp].isClose = false;
            (listTmp[itemTmp].showAt = false), (listTmp[itemTmp].isMaximize = false);
            updateSizeWidgetLocal(false);
        }
        return handleSaveChannelSelected(listTmp);
    };

    const handleSaveChannelSelected = (data) => {
        const { updateChannelSelectedLocal } = chatActionCreators;
        updateChannelSelectedLocal(data);
        setBubbleChatSession(data);
    };

    const handleShowRocketChat = (channel) => {
        const listTmp = [...listChannelsSelected];
        const timeShow = new Date().getTime();
        const checkUnique = listTmp.findIndex((item) => item?._id === channel?._id);
        if (checkUnique === -1) {
            return handleSaveChannelSelected([...listTmp, { ...channel, isHidden: false, showAt: timeShow, isMaximize: false ,isClose : false}]);
        } else {
            if (!isTop3TimeStamp(listTmp[checkUnique].showAt, listTmp, listTmp[checkUnique]?.isHidden)) {
                listTmp[checkUnique].showAt = timeShow;
                listTmp[checkUnique].isHidden = false;
                listTmp[checkUnique].isMaximize = false;
                listTmp[checkUnique].isClose = false;
                return handleSaveChannelSelected(listTmp);
            }
        }
    };

    const handleMaximizeWidget = (key, channelID) => {
        const { updateSizeWidgetLocal } = chatActionCreators;
        const listTmp = [...listChannelsSelected];
        const itemTmp = listTmp.findIndex((item) => item?._id == channelID);
        if (itemTmp !== -1) {
            const booleanMaximize = key == 'maximize' ? true : false;
            listTmp[itemTmp].isMaximize = booleanMaximize;
            updateSizeWidgetLocal(booleanMaximize);
        }
        return handleSaveChannelSelected(listTmp);
    };

    const boxChatHiddens = useMemo(() => {
        return listChannelsSelected?.length > 0 ? listChannelsSelected.filter((i) => i.isHidden && !i.isClose) : [];
    },[listChannelsSelected])

    const isMaximizePopup = listChannelsSelected?.some((item) => item.isMaximize && !item.isHidden && !item.isClose);
    const stylePopupChat  = isMaximizePopup ? {bottom: 5,right: 0} : {}

    return (
        <>
            <Box className={classes?.popperChat} style={stylePopupChat}>
                {listChannelsSelected &&
                    Array.isArray(listChannelsSelected) &&
                    listChannelsSelected.length > 0 &&
                    listChannelsSelected.map((item, index) => (
                        //rocket chat
                        <ChatBox
                            handleCloseChat={handleCloseRocketChat}
                            channelSelected={item}
                            handleHiddenBubble={handleHiddenBubble}
                            isHidden={!isTop3TimeStamp(item?.showAt, listChannelsSelected, item?.isHidden)}
                            handleMaximizeWidget={handleMaximizeWidget}
                            isHiddenMaximize={isMaximizeWidget && !item?.isMaximize}
                        />
                    ))}
                {!isMaximizeWidget && (
                    <Box style={{ display: 'none', flexDirection: 'column', width: 55, marginBottom: 20, marginLeft: 30 }}>
                        <ListBubbleChat
                            listChannels={listChannelsSelected}
                            handleHiddenBubble={handleHiddenBubble}
                            handleShowChat={handleShowRocketChat}
                        />
                    </Box>
                )}
            </Box>
            {
                <>
                    {boxChatHiddens?.map((item, index) => {
                        const postion = boxChatHiddens?.length > 5 ? index + 1 : index;
                        return <>{index < 5 && <ListBoxChatHidden item={item} postion={postion} handleShowRocketChat={handleShowRocketChat}/>}</>;
                    })}
                    {boxChatHiddens?.length > 5 && (
                        <div className={classes.userFollowerFisrt} style={{ zIndex: 10000, right: 10, bottom: 60 }}>
                            <Typography className={classes.textCount}>+{boxChatHiddens?.length - 5}</Typography>
                        </div>
                    )}
                </>
            }
        </>
    );
};

const mapStateToProps = (state) => ({});

const mapDispatchToProps = (dispatch) => ({
    chatActionCreators: bindActionCreators(chatActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default React.memo(compose(withRouter, withConnect)(ChatBoxComponent));
