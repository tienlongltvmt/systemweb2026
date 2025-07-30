import React,{useState,useEffect} from 'react';
import useStyles from './styles';
import {
    Button, Typography, Box, IconButton, List, Popover, ListItem,
    ListItemText
} from '@material-ui/core';
import { colors } from '@constants/colors';
import { icons ,images} from '@assets/index';
import { tabExtendChat } from '@constants/defaultValue';

const HeaderChat = (props) => {
    const { avatar,openDialogChat,channelSelected,
        openDialogAddMember, openDialogShowFile, openDialogShowMember, onClosePopover,
        isHidden
    } = props;
    const classes =useStyles();
    const [anchorEl, setAnchorEl] = useState(null);

    useEffect(() => {
        handleClose();
    }, [openDialogChat,isHidden]);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const open =!isHidden ? Boolean(anchorEl) :false;
    const id = open ? 'simple-popover' : undefined;
    
    const handleFunction = (name) => {
        switch (name) {
        case 'add-member':
            return openDialogAddMember();
            
        case 'member':
            return openDialogShowMember();
            
        case 'file-shared':
            return openDialogShowFile();
            
        case 'close-chat':
            return onClosePopover(channelSelected?.channel_id);
            
        default:
            break;
        }
    };
    return (
        <Box className={classes?.headerContainer}>
            <Box className={classes?.headerRowInfo}>
                <img className={classes?.headerAvatar} 
                    src={channelSelected?.avatar_url ?
                        `data:image/jpeg;base64,${channelSelected?.avatar_url}` :images?.avatarDefault
                    }/>
                <Typography className={classes?.headerChatName}>{channelSelected?.channel_name}</Typography>
            </Box>
            <IconButton className={classes?.headerBtnExtend} onClick={handleClick}>
                <img className={classes?.headerIconExtend} src={icons?.threeDotCol}/>
            </IconButton>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
            >
                <List className={classes.root}>
                    {tabExtendChat&& Array.isArray(tabExtendChat) && tabExtendChat.map((value, index) => {
                        const labelId = `checkbox-list-label-${value}`;
                        return (
                            <ListItem key={value?.key} role={undefined}
                                dense button onClick={() => handleFunction(value?.key)}
                                className={classes.listItem}>
                                {value?.icon && <img className={classes.iconFilter} src={value?.icon}/>}
                                <ListItemText className={classes.listText} 
                                    id={labelId} primary={`${value?.text}`} />
                            </ListItem>
                        );
                    })}
                </List>
            </Popover>
        </Box>
    );    
};
export default HeaderChat;