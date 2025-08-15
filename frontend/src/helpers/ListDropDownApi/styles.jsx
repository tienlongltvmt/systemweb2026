import  { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root:{
        borderRadius: 20,
        padding:4,
        '& .MuiPopover-paper':{
            marginTop:10
        }
    },
    iconNotificationStyles: {
      background: colors.brandThirdC100,
      padding: 7,
      '& .MuiBadge-badge': {
        background: colors.textError,
        color: colors.white,
        fontSize: 12,
        fontWeight: 500,
        lineHeight: '150%',
        padding: 5,
        borderRadius: 100,
      }
    },
    iconChecked:{
        border:'none',
        outline:'none',
        background:colors.checkedColor,
        '&:hover': {
            background:colors.checkedColor,
        }
    },
    notyTitle: {
        fontSize: 14, 
        fontWeight: 700,
        color: '#999999'
    },
    notyBody: {
        fontSize: 14, 
        fontWeight: 400,
        color: '#999999',
        display: '-webkit-box',
        boxOrient: 'vertical',
        lineClamp: 3,
        wordBreak: 'break-word',
        overflow: 'hidden',
        textOverflow:'ellipsis',

    },
    notyTime: {
        fontSize: 12, 
        fontWeight: 400,
        color: '#999999',
        display:'flex',
        justifyContent:'flex-end',
        width:100,
    },
    notyTitleUnread: {
        fontSize: 14, 
        fontWeight: 700,
        color: '#000000'
    },
    notyBodyUnread: {
        fontSize: 14, 
        fontWeight: 400,
        color: '#000000',
        display: '-webkit-box',
        boxOrient: 'vertical',
        lineClamp: 3,
        wordBreak: 'break-word',
        overflow: 'hidden',
        textOverflow:'ellipsis',

    },
    notyTimeUnread: {
        fontSize: 12, 
        fontWeight: 400,
        color: '#000000',
        display:'flex',
        justifyContent:'flex-end',
        width:100,
    },
    listItem: {
        // height: 100,
        borderWidth:0,
        borderTopWidth: 1, borderColor: colors?.borderGray,
        borderStyle:'solid',
        display:'flex',
        flexDirection: 'column',
        '&.MuiListItem-dense':{
            paddingTop: '0',
            paddingBottom: '0'
        },
        '&:first-child': {
            borderWidth:0,
        },
    },
    listItemUnread: {
        borderWidth:0,
        borderTopWidth: 1, 
        borderColor: colors?.borderGray,
        borderStyle:'solid',
        display:'flex',
        flexDirection: 'column',
        '&.MuiListItem-dense':{
            paddingTop: '0',
            paddingBottom: '0'
        },
        '&:first-child': {
            borderWidth:0,
        },
    },
    buttonFilter: {
        width: 40,
        minWidth:40,
        height: 40,
        borderRadius: 20,
        padding: 0,
        borderWidth: 1, borderColor: colors?.dimWhite,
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
    containerPopover:{
        height:'auto',
        maxHeight:'90vh !important',
        borderRadius:6,
        elevation:2,
        overflowX:'hidden',
        overflowY:'hidden',
        marginTop:10,
        maxWidth:'450px !important',
        minWidth: '350px !important',
    },
    divIcon:{
        width:36,
        height:36,
        background: '#F5F5F5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        cursor:'pointer',
        marginRight: 10
    },
    dropList:{
        zIndex: '100000',
        width: 300,
        padding: 12,
        position:' absolute',
        right: 0,
        background: '#fff',
        border: '1px solid #E5E5E5',
        borderRadius: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 16
    },
    item:{
        display:'flex',
        alignItems:'center',
        gap:8,
        cursor:'pointer',
        color: '#000000',
     padding: 4,
        '&:hover':{
            background: '#f5f5f5'
        }
    }
}));