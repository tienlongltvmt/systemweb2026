import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    detailContact: {
        position: 'relative',
        backgroundColor: '#F6F6F6',
        borderRadius: 28,
        padding: '40px 48px 24px 48px',
        margin: '150px 50px 0px 50px',
        minHeight: 'calc(100vh - 160px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
    },
    header: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: 24,
    },
    avatarMain: {
        width: 100,
        height: 100,
        borderRadius: '50%',
        border: '3px solid #fff',
        objectFit: 'cover',
        backgroundColor: '#f0f0f0',
        position: 'absolute',
        top: -50,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 2,
    },
    name: {
        color: '#111',
        fontSize: 18,
        fontWeight: 600,
    },
    nameRow: {
        marginTop: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    },
    verifiedIcon: {
        width: 20,
        height: 20,
    },
    positionRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        marginTop: 4,
        '& .MuiInputBase-root': {
            borderRadius: '28px',
        },
    },
    customSelectPosition: {
        '& .MuiSelect-select': {
            fontSize: '14px',
            backgroundColor: '#fff',
            color: '#151515',
            padding: '8px 12px',
            borderRadius: '28px',
        },
        '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#ccc',
        },
        '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#1976d2',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#1976d2',
        },
    },
    arrowDown: {
        width: '9px',
        height: '5px',
        pointerEvents: 'none',
        position: 'absolute',
        right: '12px',
        top: '50%',
        transform: 'translateY(-50%)',
    },
    iconOpen: {
        transform: 'rotate(180deg)',
        transition: '0.3s',
        top: '40%',
    },
    emailButton: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: '#005FAF',
        color: '#fff',
        borderRadius: '28px',
        padding: '10px 20px',
        textTransform: 'none',
        fontSize: '14px',
        fontWeight: 500,
        textDecoration: 'none',
        border: 'none',
        cursor: 'pointer',
        '&:hover': {
            backgroundColor: '#005bb5',
            textDecoration: 'none',
            color: '#fff',
        },
        '& img': {
            width: '20px',
            height: '20px',
        },
    },
    body: {
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        backgroundColor: '#FFFFFF',
        borderRadius: 28,
        minHeight: 'calc(100vh - 340px)',
        [theme.breakpoints.down('1280')]: {
            gridTemplateColumns: '1fr',
        },
    },
    leftCol: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
    },
    rightCol: {
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '62vh',
        overflowY: 'auto',
        [theme.breakpoints.down('1280')]: {
            overflowY: 'hidden',
        },
        minWidth: '50vh',
    },
    infoCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: '8px 14px',
        wordBreak: 'break-word',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 600,
        color: '#151515',
        paddingBottom: 8,
    },
    titleInfo: {
        flex: 1,
        fontSize: 16,
        fontWeight: 400,
        color: '#64768B',
    },
    wrapInfo:{
      paddingTop: 15,
    },
    textInfo: {
        flex: 2,
        fontSize: 16,
        color: '#151515',
        fontWeight: 500,
    },
    scrollBox: {
        overflowY: 'auto',
    },
    contractTypeCustom: {
        backgroundColor: '#E6F1FE',
        color: '#006FEE',
        borderRadius: 20,
        padding: '6px 14px',
        fontSize: 14,
        fontWeight: 400,
        whiteSpace: 'nowrap',
        width: 'fit-content',
    }
}));
