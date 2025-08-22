import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    wrapper: {
        width: '100%',
        height: '100%',
        position: 'relative'
    },
    body: {
        background: '#fff',
        borderRadius: '12px',
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 200px)',
        padding: '12px'
    },
    header: {
        fontWeight: 600,
        fontSize: '16px',
        marginBottom: '10px'
    },
    listWithLine: {
        position: 'relative',
        margin: 0,
        '& > div': {
            position: 'relative',
            paddingLeft: '30px',
            '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: '20px',
                width: '1px',
                height: '100%',
                borderLeft: '1px solid #ccc'
            },
            '&:first-child::before': {
                height: '50%'
            },
            '&:last-child::before': {
                height: '50%'
            }
        }
    },
    level: {
        display: 'flex',
        alignItems: 'center',
        background: '#F6F6F6',
        borderRadius: '10px',
        padding: '8px 12px',
        marginBottom: '8px',
        cursor: 'pointer',
        transition: '0.2s',
        position: 'relative',
        '&:hover': {
            background: '#F9F1DA'
        },
        '&::before': {
            position: 'absolute',
            top: '50%',
            content:'""',
            left: '-10px',
            width: '10px',
            height: '1px',
            borderTop: '1px solid #ccc'
        }
    },
    managerNode:{
        composes: '$level',
        '&::before': {
            content: 'none',
        }
    },
    selfNode: {
        background: '#E6F1FE',
        border: '1px solid #cdd9ff',
    },
    avatar: {
        width: '36px',
        height: '36px',
        marginRight: '10px'
    },
    content: {
        flex: 1
    },
    title: {
        fontWeight: 600,
        fontSize: '14px'
    },
    subTitle: {
        fontSize: '12px',
        color: '#666'
    },
    button: {
        border: 'none',
        background: '#f0f0f0',
        borderRadius: '50%',
        width: '28px',
        height: '28px',
        fontSize: '12px',
        cursor: 'pointer',
        marginLeft: '8px'
    },
    buttonActive: {
        background: '#007bff',
        color: '#fff'
    },
    viewMore: {
        textAlign: 'center',
        marginTop: '10px'
    },
    loadingBox: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '200px'
    }
}));
