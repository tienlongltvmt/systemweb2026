import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        width:'100%',
        display:'flex',
        flexDirection:'column',
        height: '80vh'
    },
    blockChat: {
        marginTop: 25,
        display: 'flex',
        flexDirection: 'row'
    },
    boxLeft: {
        width: 360,
        border: '1px solid #E7E7E7',
        borderRadius: '5px 0px 0px 5px',
        height: '80vh',
    },
    boxRight: {
        width: '100%',
        borderRadius: '5px 0px 0px 5px',
        height: '80vh',
    },
    titleProject:{
        fontWeight:500,
        fontSize:18,
        color: '#000000',
    },
    title: {
        fontWeight:500,
        fontSize:16,
        color: '#000000',
        padding: '20px 20px 10px 20px'
    },
    groups: {
        height: '80%',
        overflowY: 'auto',
    },
    detailGroup: {
        padding: '12px 20px 16px 20px',
        height: 65,
        display: 'flex',
        marginBottom: 5,
        cursor: 'pointer',
        borderRadius: 12,
        marginRight: 4
    },
    detailGroupUnread: {
        padding: '12px 20px 16px 20px',
        backgroundColor: '#F2F2F2',
        height: 65,
        display: 'flex',
        marginBottom: 5,
        cursor: 'pointer'
    },
    avatarBox: {
        position: 'relative',
        flex: '0 0 32px',
        width: 32,
        height: 32,
        marginRight: 10,
    },
    avatar: {
        '& img': {
            borderRadius: '50%',
            width: '100%',
            height: '100%',
        }
    },
    // Info
    itemInfo: {
        display: 'flex',
        flexDirection: 'column',
        width: 270,
    },
    infoTop: {
        display: 'flex',
        justifyContent: 'space-between',
        width: '100%',
    },
    userName: {
        fontSize: 14,
        fontWeight: 400,
        color: '#000000',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        maxWidth: 200,
    },
    userNameUnread: {
        fontSize: 14,
        fontWeight: 500,
        color: '#000000',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        maxWidth: 200,
    },
    unread: {
        fontSize: 10,
        fontWeight: '700'
    },
    boxUnRead: {
        backgroundColor: '#C4C4C4',
        width: 22,
        height: 22,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '50%',
    },
    infoBottom: {
        display: 'flex',
        justifyContent: 'space-between',
        width: '100%',
        color: '#000000',
        fontSize: 12
    },
    lastMess: {
        lineHeight: 2,
        color: '#000000',
        fontWeight: 400,
        fontSize: 12,
        opacity: 0.5
    },
    lassMessUser: {
        lineHeight: 2,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        maxWidth: 200,
        fontWeight: 400,
        color: '#000000',
        opacity: 0.5
    },
    lassMessUserUnread: {
        lineHeight: 2,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        maxWidth: 200,
        fontWeight: 700,
        color: '#000000',
        opacity: 1
    },
    chatRoom: {
        width: '100%',
        height: '100%'
    },
    // responsive
    '@media (max-width: 1115px)': {
        boxLeft: {
            width: 100,
        },
        itemInfo: {
            display: 'none'
        },
        title: {
            display: 'none'
        }
    },
    boxSearch: {
        width: '100%',
        display: 'flex',
        padding: '5px 15px 10px 15px'
    },
    containerSearch: {
        width: '100%',
        height:36,
        backgroundColor: colors?.smokeWhite,
        borderRadius: '30px',
        borderWidth: 0,
    },
    search: {
        display: 'flex',
        height: '36px !important',
        width: '100%',
        alignItems: 'center',
        fontSize: 14, fontWeight: '400',
        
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
    selectedBox:{
        backgroundColor:'#007FFF'
    }
}));