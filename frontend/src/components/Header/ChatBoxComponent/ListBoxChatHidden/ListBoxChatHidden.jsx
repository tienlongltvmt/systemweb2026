import { Tooltip, Box } from '@material-ui/core';
import { API_CHAT_END_POINT } from '@services/types/apiEndPoint';
import React from 'react';
import useStyles from './styles';

const ListBoxChatHidden = (props) => {
    const { item, postion, handleShowRocketChat } = props;
    const classes = useStyles();
    const positionItem = postion * 40;
    return (
        <Tooltip title={item?.name ?? ''}>
            <Box
                className={classes.root}
                style={{ backgroundImage: `url(${API_CHAT_END_POINT}/avatar/room/${item?.rid}`, bottom: 60 + positionItem }}
                onClick={() => handleShowRocketChat(item)}
            />
        </Tooltip>
    );
};

export default ListBoxChatHidden;
