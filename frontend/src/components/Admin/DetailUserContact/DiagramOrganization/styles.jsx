import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    wrapper: {
        width: '100%',
        height: '100%',
        position: 'relative',
        paddingTop: 8,
    },
    body: {
        background: '#fff',
        borderRadius: '12px',
        maxHeight: 'calc(100vh - 200px)',
    },
    header: {
        fontSize: 18,
        fontWeight: 600,
        color: '#151515',
        paddingBottom: 8,
    },
    wrapperNode: {
        margin:0,
    },
    wrapperNodeLevel: {
        position: 'relative',
        paddingLeft: 40,
    },
    level: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        minHeight: 50,
        marginBottom: 8,
        background: '#F6F6F6',
        borderRadius: 10,
        padding: '7px 12px',
        cursor: 'pointer',
        transition: '0.2s',
        '&:hover': { background: '#F9F1DA' },
        '&::before': {
            content: '""',
            position: 'absolute',
            top: '-15%',
            left: -16,
            width: 15,
            height: 35,
            borderBottom: '1px solid #E3E3E3',
            borderLeft: '1px solid #E3E3E3',
            borderBottomLeftRadius: 28,
            pointerEvents: 'none',
        }
    },
    verticalLine:{
        position: 'relative',
        '&::before': {
            content: '""',
            position: 'absolute',
            left: 20,
            top: -8,
            borderLeft: '1px solid #E3E3E3',
            pointerEvents: 'none',
        },
    },
    oneChild: {
        '&::before': { height: '40%' },
    },
    multiChild: {
        '&::before': { height: '90%' },
    },
    noLineNode: {
        composes: '$level',
        '&::before': { display: 'none' }
    },
    selfNode: {
        background: '#E6F1FE',
        border: '1px solid #cdd9ff',
    },
    childrenNode: {
        composes: '$level',
        '&::before': {
            height: 30,
            top: 0,
            left: -20,
            width: 20,
        }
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
        marginTop: '10px',
        display: 'flex',
        justifyContent: 'center',
        gap: 5,
        cursor: 'pointer',
        color: '#005FAF',
    },
    loadingBox: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '200px'
    },
    userGroupRounded:{
        display:'flex',
        gap: 2,
        color: '#97A3B2',
        fontSize: 14,
        fontWeight: 400,
    }
}));
