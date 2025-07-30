import React,{useEffect,useState} from 'react';

import { Box, IconButton, TextField,Grid,Input,Popover } from '@material-ui/core';
import { colors } from '@constants/colors';
import { icons } from '@assets/index';
import DropZoneFile from './DropZoneFile';
import useStyle from './styles';

const FooterChat = (props) => {
    const classes = useStyle();
    const {getRootProps,getInputProps,currentFile,
        stateChat,handleDataChat,onClickSendMessage
    }= props;
    return (
        <React.Fragment>
            <Box className={classes?.footerContainer}>
                <Box className={classes?.footerBoxLeft}>
                    <DropZoneFile
                    // handleFile={chooseFile}
                    // isLoading={isLoading}
                        getRootProps={getRootProps}
                        getInputProps={getInputProps}
                        initialValues={currentFile}
                        maxFiles = {5}
                    />
                    <Input
                        disableUnderline={true}
                        fullWidth={true}
                        className={classes?.inputMessage}
                        placeholder="Tin nhắn"
                        value={stateChat?.message}
                        onChange={handleDataChat}
                        onKeyPress={(event)=>{
                            if(event.key === 'Enter'){
                                return onClickSendMessage();
                            }
                        }}
                        InputProps={{
                            className: classes?.underline
                        }} />
                </Box>
                <IconButton className={classes?.btnSend}
                    onClick={onClickSendMessage}
                >
                    <img className={classes?.iconSend} src={icons?.sendIcon}/>
                </IconButton>
            </Box>
        </React.Fragment>
    );
};

export default FooterChat;