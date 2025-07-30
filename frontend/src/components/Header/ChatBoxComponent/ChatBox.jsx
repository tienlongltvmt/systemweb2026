import React, { useState, useEffect, useRef } from 'react';
import { Tooltip, Zoom, List, ListItemText } from '@material-ui/core';
import useStyles from './styles';
import { colors } from '@constants/colors';
import IframeChat from './IframeComponent';
import IframeDirectComponent from './IframeDirectComponent';
import { icons } from '@assets';
import { styled } from '@material-ui/styles';
import clsx from 'clsx';
import './style.scss';

function ChatBox(props) {
    const { handleCloseChat, channelSelected, isHidden, isHiddenMaximize, handleHiddenBubble, handleMaximizeWidget } = props;
    const classes = useStyles();

    const handleHidden = (id) => {
        handleHiddenBubble(id);
    }
    const handleClose = (id) => {
        handleCloseChat(id)
    }
    return (
        <div
            className={clsx(classes.boxPopper, 'block-chat-box', {
                [classes.boxPopperMaximize]: channelSelected?.isMaximize,
            })}
            key={channelSelected?._id}
            id={channelSelected?._id}
            style={{ display: !isHidden && !isHiddenMaximize ? 'block' : 'none' }}
        >
            <div
                className={clsx(classes.divActionExit, 'tool-header-chat-box', {
                    [classes.divActionExitMaximize]: channelSelected?.isMaximize,
                })}
            >
                <TooltipIcon title="Ẩn" channelID={channelSelected?._id} icon={icons?.minusIconWhite} actionIcon={handleHidden} />
                {channelSelected?.isMaximize ? (
                    <TooltipIcon
                        title="Thu nhỏ"
                        channelID={channelSelected?._id}
                        icon={icons?.minimizeIconWhite}
                        actionIcon={handleMaximizeWidget}
                        keyWord="minimize"
                    />
                ) : (
                    <TooltipIcon
                        title="Phóng to"
                        channelID={channelSelected?._id}
                        icon={icons?.maximizeIconWhite}
                        actionIcon={handleMaximizeWidget}
                        keyWord="maximize"
                    />
                )}
                <TooltipIcon title="Đóng" channelID={channelSelected?._id} icon={icons?.closeIconWhite} actionIcon={handleClose} />
            </div>
            {channelSelected?.name ? <IframeChat nameChannel={channelSelected?.name} /> : <IframeDirectComponent rid={channelSelected.rid} />}
        </div>
    );
}

export default React.memo(ChatBox);

const TooltipIcon = (props) => {
    const { actionIcon, title, icon, channelID, keyWord } = props;
    const classes = useStyles();
    return (
        <Tooltip
            key={`tooltip-${channelID}`}
            title={title}
            arrow
            placement="bottom"
            TransitionComponent={Zoom}
            classes={{ arrow: classes?.arrowTooltip, tooltip: classes?.toolTipBlack }}
        >
            <img
                src={icon}
                className={classes?.iconCloseWidget}
                onClick={keyWord ? () => actionIcon(keyWord, channelID) : () => actionIcon(channelID)}
            />
        </Tooltip>
    );
};
