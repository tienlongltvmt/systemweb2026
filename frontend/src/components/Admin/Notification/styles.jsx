import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    listNotification: {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 16,
        background: '#f6f6f6',
        padding: 16,
        borderRadius: 16,
    },
    root: {
        padding: '0px 20px'
    },
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        marginLeft: 8,
        marginBottom: 8
    },
    titlePage:{
        fontWeight: 500,
        fontSize: 18,
        color:'#26200C',
        marginTop: 8,
        marginBottom: 16
    },
    itemNotification:{
        width: '100%',
        borderRadius: 8,
        boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.15)',
        padding:'16px',
        cursor: 'pointer',
        height: '100%'
    },
    titleNotification:{
        fontSize: 14,
        // fontWeight:400,
        color:'#333333'
    },
    titleNotificationDueDate:{
        fontSize: 14,
        fontWeight:700,
        color:'#333333'
    },
    timeNotification:{
        fontSize: 12,
        padding: 20,
        color:'#999999'
    },
    timeNotificationDueDate:{
        fontWeight: 700,
        fontSize: 12,
        color:'#333333'
    },
    pagination:{
        marginTop: 20,
    },
    notyTitle: {
        fontSize: 14, 
        fontWeight: 700,
        color: '#999999'
    },
    notyBody: {
        fontWeight: 400,
        fontSize: 14,
        color:'#999999',
        display: "-webkit-box",
        boxOrient: "vertical",
        wordBreak: "break-word",
        overflow: "auto",
        maxHeight:"60px",
    },
    notyTime: {
        fontSize: 12, 
        fontWeight: 400,
        color: '#999999'
    },
    notyTitleUnread: {
        fontSize: 14, 
        fontWeight: 700,
        color: '#000000'
    },
    notyBodyUnread: {
        fontWeight: 400,
        fontSize: 14,
        color: '#000000',
        display: "-webkit-box",
        boxOrient: "vertical",
        wordBreak: "break-word",
        overflow: "auto",
        maxHeight:"60px",
    },
    notyTimeUnread: {
        fontSize: 14, 
        fontWeight: 400,
        color: '#000000'
    },
    noNotification: {
        fontSize: 14,
        fontWeight: 400,
        color: '#999999'
    }
}));