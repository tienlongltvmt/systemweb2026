// created by vandao on 20/04/2022;
import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

const flexCenter = {
    display:'flex',
    alignItems:'center',
    justifyContent:'center'
};
export default makeStyles((theme) => ({
    main:{
        display:'flex',
        flexDirection:'column',
        gap:24,
    },
    cardView: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        borderRadius: 12,
        minHeight: 200,
        width: '100%',
        height: '100%',
        backgroundColor: '#F6F6F6',
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        '&:hover': {
            border: '1px solid #9C5EFF',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        },
    },
    avatarWrapper: {
        position: 'relative',
        marginRight: 16,
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: '50%',
        objectFit: 'cover',
    },
    statusDot: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 12,
        height: 12,
        backgroundColor: '#4CAF50',
        borderRadius: '50%',
        border: '2px solid #fff',
    },
    info: {
        flex: 1,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        minWidth: 0,
    },
    name: {
        fontSize: 15,
        fontWeight: 600,
        marginBottom: 4,
        maxWidth: '100%',
    },
    jobLine: {
        fontSize: 14,
        color: '#555',
        marginBottom: 6,
        wordWrap: 'break-word',
    },
    emailRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    iconMail: {
        width: 24,
        height: 24,
        flexShrink: 0,
    },
    emailText: {
        fontSize: 14,
        color: '#1976d2',
        textDecoration: 'none',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
}));
