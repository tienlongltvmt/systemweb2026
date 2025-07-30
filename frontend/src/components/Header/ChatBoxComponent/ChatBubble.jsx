import React,{useState} from 'react';
import {icons,images} from '@assets';
import {colors} from '@constants/colors';
import  useStyles from './styles';
import {Collapse,Tooltip,Zoom} from '@material-ui/core';
import {isTop5TimeStamp} from '@commons/utils';
import {useSelector} from 'react-redux';

const API_CHAT_END_POINT=process.env.URL_CHAT_API;


const ListBubbleChat =(props)=>{
    const {listChannels,handleHiddenBubble,
        handleShowChat,
        defaultVisible} = props;
    const [visible, setVisible] = React.useState(true);
    const classes  = useStyles();
    const isMaximizeWidget = useSelector(state=>state?.chat?.isMaximizeWidget);

    const handleClickCollapse =()=>{
        setVisible(!visible)
    }
    const isHiddenNodeCollapse = listChannels.findIndex(item =>item?.showAt);

    return(
        <div className={classes?.containerListBubble}>
            <Collapse in={visible} 
            timeout={500}>
                {
                    listChannels && Array.isArray(listChannels) && listChannels.length>0 
                    && listChannels.map(item=>(
                            <ChatBubble
                            isHidden={!item?.isHidden || !isTop5TimeStamp(item?.showAt,listChannels) }
                            nameChannel={item?.name}
                            idChannel={item?._id}
                            handleShowChat={()=>handleShowChat(item)}
                            handleHiddenBubble={handleHiddenBubble}
                        />
                    ))
                }
            </Collapse>
            {
                isHiddenNodeCollapse !==-1 &&
                 <NodeCollapseComponent
                visible={visible}
                onClickCollapse={handleClickCollapse}
                />
            }
           
        </div>
    )
};

export default ListBubbleChat;

const ChatBubble=(props)=>{
    const {nameChannel,idChannel,handleHiddenBubble,
        handleShowChat,isHidden} = props
    const classes = useStyles();
    const [isHover,setIsHover] =useState(false)
    return(
        <Tooltip
            title={nameChannel}
            arrow
            placement="left"
            TransitionComponent={Zoom}
            open={isHover}
        >
        <div className={classes?.divBubble}
        style={{display:isHidden ? 'none':'block'}}
        onMouseEnter={()=>setIsHover(true)}
        onMouseLeave={()=>setIsHover(false)}
        >
            {
                isHover &&
                <div className={classes?.divCloseBubble}>
                <img className={classes?.iconCloseBubble} src={icons?.closeIconFill}
                onClick={()=>handleHiddenBubble(idChannel)}/>
                </div>
            }
            <img className={classes?.imgAvatar} src={`${API_CHAT_END_POINT}/avatar/room/${idChannel}`}
            onClick={()=>handleShowChat()}
            />
            </div>
        </Tooltip>
    );
};

const NodeCollapseComponent =(props)=>{
    const {visible, onClickCollapse} = props;
    const classes = useStyles();

    return(
        <div className={classes?.divCollapseBubble}
        style={{
            transform: visible ? '' : 'rotate(135deg)', 
            transition: 'transform 150ms ease', // smooth transition
        }}
        onClick={()=>onClickCollapse()}
        >
            <img className={classes?.iconCollapseBubble} src={icons?.closeIconChat}/>
            </div>
    )
}