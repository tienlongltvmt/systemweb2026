import  { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root:{
        minWidth: "calc(10vw + 164px)",
        height:"100%",
        borderRadius: 20,
        padding: "5px 15px 5px 15px",
        "& .MuiPopover-paper":{
            marginTop:10
        }
    },
    iconNotificationStyles: {
        border:`1px solid ${colors.hoverColor}`,
        '&:hover': {
            background:colors.hoverColor,
        }
    },
    iconChecked:{
        border:"none",
        outline:'none',
        background:colors.checkedColor,
        '&:hover': {
            background:colors.checkedColor,
        }
    },
    boxHeader:{
        width:'100%',
        padding: "15px 15px 5px 15px",
    },
    titleGroup: {
        fontSize:16,fontWeight:'400',
        color: colors?.black
    },
    createGroupMess: {
        fontSize: 14,
        color: "#4A90E2",
        cursor: "pointer"
    },
    txtChannelName: {
        fontSize: 14, 
        fontWeight: 400,
        color: colors?.black,
        width:"70%",
        textOverflow:'ellipsis',
        overflow: 'hidden',
        whiteSpace:'nowrap',
    },
    txtChannelNameUnread: {
        fontWeight: 500,
    },
    txtMessageChannel: {
        fontSize: 12, 
        fontWeight: 400,
        color: '#999999',
        width:"90%",
        textOverflow:'ellipsis',
        overflow: 'hidden',
        whiteSpace:'nowrap',

    },
    divShowAll:{
        position:'sticky', bottom:0,
        height:40, backgroundColor:colors?.white,
        width:'100%',display:'flex',justifyContent:'center',
        alignItems:'center' ,
        borderWidth:0, borderTopWidth:1,borderStyle:'solid',
        borderColor:colors?.borderGray,
        padding:'0px 18px 0px 18px'
    },
    txtTimSend: {
        fontSize: 12, 
        fontWeight: 400,
        color: '#999999'
    },
    txtShowAll:{
        fontSize:14,fontWeight:'400', 
        color:colors?.blue, cursor:'pointer',
        textDecoration: 'none',
        '&:hover':{
            textDecoration:'underline'
        }
    },
    boxTitle: {
        width: "inherit",
    },
    hidden: {
        display: "none !important"
    },
    boxSearch:{
         width: '100%', height: 36, 
         display: 'flex' ,
         marginTop:15,
         marginBottom:5
    },
    noMessage: {
        width: '100%',
        display:'flex',alignItems:'center',justifyContent:'center'
    },
    txtNoMessage: {
          fontSize: 14, 
        fontWeight: 400,
        color: '#d6d6d6',
        margin: "10px 5px",
    },
    txtMessageChannelUnread: {
        fontWeight: 700,
        color: '#000000',
    },
    notyTimeUnread: {
        fontSize: 12, 
        fontWeight: 400,
        color: '#000000'
    },
    messItem: {
        padding: "5px 0px 5px 5px",
    },
    listItem: {
        padding: "5px 0px 5px 0px",
        display:'flex',
        flexDirection: 'column',
        borderRadius:6,
        '&.MuiListItem-dense':{
            paddingTop: '0',
            paddingBottom: '0'
        },
        '&:first-child': {
            borderWidth:0,
        },
    },
    listItemUnread: {
        padding: "5px 0",
    },
    buttonFilter: {
        width: 40,
        minWidth:40,
        height: 40,
        borderWidth: 0,
        borderRadius: 20,
        padding: 0,
        borderStyle:'solid',
        '& focus': {
            borderColor:colors?.blueActive,},
        '&:hover': {
            borderColor:colors?.blueActive,},
    },
    iconFilter: {
        width: 15, height: 15,
        marginRight:8
    },
    listText: {
        fontSize: 14, 
        fontWeight: 400,
        color:colors?.lightBlack,
        justifyContent: 'flex-start',
    },
    ButtonNoti:{
        width: '100%',
        height: '100%',
        color:'#007FFF',
        fontWeight: 400,
        fontSize: 14
    },
    search: {
        display: 'flex',
        height: '36px !important',
        width: '100%',
        alignItems: 'center',
        fontSize: 14, fontWeight: '400',
        
    },
    containerSearch: {
        width: '100%',
        height:36,
        backgroundColor: colors?.smokeWhite,
        borderRadius: '30px',
        borderWidth: 0,
    },
    iconLeft: {
        width:36,height:36,
        display:'flex',justifyContent:'center',
        alignItems:'center',
        '&:hover': {
            backgroundColor:'#F5F5F5'
        },
    },
    searchIcon: {
        width: 16, height: 16,
    },
    avatarChannel:{ 
        borderRadius: "50%", display: "inline-block",
    marginRight: "10px", width:32,height:32 
    },
    containerPopover:{
        height:'auto',
        maxHeight:'90vh !important',
        borderRadius:6,
        elevation:2,
        overflowX:'hidden',
        overflowY:'hidden',
        marginTop:10,
    },
    boxScroll:{
            height:'calc(100% - 40px)',
            overflowX: 'hidden',
    }
}));