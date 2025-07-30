import React,{useEffect,useState,useRef} from 'react';

import {
    Box, List,Typography,
} from '@material-ui/core';
import useStyles from './styles';
import { icons ,images} from '@assets/index';
import { colors } from '@constants/colors';
import {getUserInfoAruze} from '@commons/storage';
import {showImageFile,isToday} from '@commons/utils';
import {useSelector} from 'react-redux';
import {ProcessLoading} from '@helpers/index';

const BodyChat = (props) => {
    const { dataChat, listAttach,handleScroll ,
        isScrollBottom,paginationChat , downloadFile,isLoadingFirst
    } = props;
    const classes = useStyles();
    const myId = getUserInfoAruze()?.uid;
    const messageEl =useRef(null);
    const isGetMessageReceive = useSelector(state=>state?.chat?.status?.isGetMessageReceive);
    // const [isLoadingFirst,setLoadingFirst]=useState(false);
    useEffect(() => {
        if (messageEl ) {
            messageEl.current.addEventListener('DOMNodeInserted', event => {
                const { currentTarget: target } = event;
                if(paginationChat?.page==3){
                    target.scroll({ top: target.scrollHeight, behavior: 'smooth' });
                }
            });
        }
    }, [paginationChat]);

    useEffect(() => {
        if (messageEl&& isScrollBottom) {
            messageEl.current.addEventListener('DOMNodeInserted', event => {
                const { currentTarget: target } = event;
                target.scroll({ top: target.scrollHeight, behavior: 'smooth' });
            });
        }
    }, [isScrollBottom]);

    // useEffect(()=>{
    //     if(dataChat && Array.isArray(dataChat)){
    //         setLoadingFirst(true);
    //     }
    // },[dataChat]);
    return (
        <Box className={classes?.bodyContainer} style={{
            height: listAttach && listAttach.length>0  ? 'calc(25vw - 55px)'
                : '25vw',
        }}
        >
            <Box style={{height:'100%',overflowX:'auto',width:'100%',paddingTop:30}}
                ref={messageEl}
                onScroll={handleScroll}
            >
                {isLoadingFirst&&dataChat && Array.isArray(dataChat) &&  dataChat.map((value, index) => {
                    if (value?.user_id === myId) {
                        return (
                            <React.Fragment key={index}>
                                {
                                    value?.breakTime && <BreakTimeChat
                                        writtenAt={value?.message[0].writtenAt} />
                                }
                                <MyChat key={index} value={value} 
                                    downloadFile={downloadFile}
                                />
                            </React.Fragment>
                        );
                    }
                    return (
                        <React.Fragment  key={index}>
                            {
                                value?.breakTime && <BreakTimeChat
                                    writtenAt={value?.message[0].writtenAt} />
                            }
                            <AnotherChat key={index} value={value}
                                downloadFile={downloadFile}
                            />
                        </React.Fragment>
                    );
                })}
                {!isLoadingFirst &&
                    <Box style={{width:'100%',height:'100%',display:'flex',
                        alignItems:'center',justifyContent:'center',
                        paddingTop:20}}>
                        <ProcessLoading
                            isLoading={!isLoadingFirst}
                        />
                    </Box>
                }
            </Box>
        </Box>
    );
};
export default BodyChat;

// eslint-disable-next-line no-undef
const canvas = document?.createElement('canvas');
const context = canvas.getContext('2d');

async function getTextWidth(text, font) {
// eslint-disable-next-line no-undef
    context.font = font ||  getComputedStyle(document.body).font;
    return  context.measureText(text).width;
}

const AnotherChat = (props) => {
    const classes = useStyles();
    const { value,key,downloadFile } = props;
    return (
        <Box className={classes?.bodyItemChat}  key={`your-chat${key}`}>
            <img className={classes?.bodyBoxAnotherChat}
                src={value?.avatar_url ? `data:image/jpeg;base64,${value?.avatar_url}` : images?.avatarDefault} />
            <Box style={{
                maxWidth: '70%',
            }}>
                <Typography className={classes?.bodyTxtUsername}>{value?.user_name}</Typography>
                <Box className={classes?.bodyBoxListAnotherChat} >
                    {value?.message && Array.isArray(value?.message) &&
                        value?.message.map((message,index) => (
                            <React.Fragment>
                                {
                                    message?.text &&
                                        <Typography
                                            key={index}
                                            style={{width:getTextWidth(message?.text,12) ,paddingRight:8 }}
                                            className={classes?.boxTxtChat}>
                                            {message?.text}
                                        </Typography>
                                }
                                {
                                    message?.files && message?.files.length >0 &&
                                    message?.files.map(file=>(
                                        <FileAttach
                                            downloadFile={downloadFile}
                                            {...file}
                                        />
                                    ))
                                }
                            </React.Fragment>
                        )
                        )}
                </Box>
            </Box>
        </Box>
    );
};

const MyChat = (props) => {
    const classes = useStyles();
    const { value,key ,downloadFile} = props;
    return (
        <Box className={classes?.bodyItemMyChat} key={`my-chat${key}`}>
            <Box className={classes?.bodyBoxMyChat}>
                {value?.message && Array.isArray(value?.message) &&
                        value?.message.map((message,index) => (
                            <React.Fragment>
                                {
                                    message?.text &&
                                <Typography
                                    key={index}
                                    align='left'
                                    style={{ width: getTextWidth(message?.text, 12),paddingLeft:8}}
                                    className={classes?.boxTxtMyChat}>
                                    {message?.text}
                                </Typography>
                                }
                                {
                                    message?.files && message?.files.length >0 &&
                                    message?.files.map(file=>(
                                        <FileAttach
                                            downloadFile={downloadFile}
                                            {...file}
                                        />
                                    ))
                                }
                            </React.Fragment>
                        )
                        )}
            </Box>
        </Box>
    );
};

const FileAttach =(props)=>{
    const {file_name,file_type,attachment_url,
        attachment_id,downloadFile} = props;
    const classes = useStyles();
    const iconFile = showImageFile(file_name);
    const typeFile = file_name && file_name.split('.');;
    return(
        <div className={classes?.bodyFileAttach}>
            <img className={classes?.bodyIconFile}
                src ={icons[iconFile]}
                onClick={()=>downloadFile(attachment_id)}/>
            <Typography className={classes?.bodyTxtNameFile}
                onClick={()=>downloadFile(attachment_id)}
            >
                {typeFile[0]}
            </Typography>
            <Typography className={classes?.bodyTxtEndFile}
                onClick={()=>downloadFile(attachment_id)}
            >
                    .{typeFile[typeFile.length-1]}
            </Typography>
        </div>
    );
};

const BreakTimeChat = (props) => {
    const {writtenAt}= props;
    const classes = useStyles();

    const dateString = !isToday(writtenAt)  ? new Date(writtenAt).
        toLocaleString('en-US', { day: '2-digit', month: '2-digit', year: 'numeric', hour12: true })
        : null;
    const dateTimeString = new Date(writtenAt).
        toLocaleTimeString().replace(/([\d]+:[\d]{2})(:[\d]{2})(.*)/, '$1$3');
    
    return (
        <Box className={classes?.bodyBreakTime}>
            <Typography className={classes?.bodyTxtBreakTime}
            >{dateTimeString}{dateString&&', '}{dateString}</Typography>
        </Box>
    );
};
